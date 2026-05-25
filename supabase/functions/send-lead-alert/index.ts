import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

// Define interface for the webhook payload from Supabase
interface WebhookPayload {
  type: 'INSERT' | 'UPDATE' | 'DELETE';
  table: string;
  record: {
    id: string;
    name: string;
    email: string;
    company?: string;
    service?: string;
    message: string;
    budget?: string;
    created_at: string;
  };
  schema: string;
}

serve(async (req) => {
  try {
    const payload: WebhookPayload = await req.json();
    const record = payload.record;

    if (!record) {
      return new Response(JSON.stringify({ error: "No record found in payload" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const twilioSid = Deno.env.get("TWILIO_ACCOUNT_SID");
    const twilioToken = Deno.env.get("TWILIO_AUTH_TOKEN");
    const adminWhatsApp = Deno.env.get("ADMIN_WHATSAPP_NUMBER"); // e.g., +91XXXXXXXXXX

    // 1. Send Email via Resend
    let emailSent = false;
    if (resendApiKey) {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Harnex Leads <onboarding@resend.dev>", // Replace with your verified sender domain if available
          to: ["wharshsingh@gmail.com", "harnextechnologies@gmail.com"],
          subject: `🔥 New Lead from ${record.name} | Harnex Technologies`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; padding: 20px; border: 1px solid #eaeaea; border-radius: 10px;">
              <h2 style="color: #ef4d23; border-bottom: 2px solid #ef4d23; padding-bottom: 10px;">New Project Inquiry</h2>
              <p><strong>Name:</strong> ${record.name}</p>
              <p><strong>Email:</strong> <a href="mailto:${record.email}">${record.email}</a></p>
              <p><strong>Company:</strong> ${record.company || 'N/A'}</p>
              <p><strong>Service:</strong> ${record.service || 'N/A'}</p>
              <p><strong>Budget:</strong> ${record.budget || 'To be discussed'}</p>
              <p><strong>Date:</strong> ${new Date(record.created_at).toLocaleString()}</p>
              <div style="margin-top: 20px; padding: 15px; bg-color: #f9f9f9; border-left: 4px solid #ef4d23; background: #f9f9f9;">
                <p style="margin: 0; font-style: italic;">"${record.message}"</p>
              </div>
            </div>
          `,
        }),
      });
      emailSent = emailRes.ok;
      if (!emailRes.ok) {
        console.error("Failed to send email via Resend:", await emailRes.text());
      }
    } else {
      console.warn("RESEND_API_KEY is not configured in Supabase secrets.");
    }

    // 2. Dispatch WhatsApp alert via Twilio (only if credentials are set)
    let whatsAppSent = false;
    if (twilioSid && twilioToken && adminWhatsApp) {
      const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`;
      const bodyParams = new URLSearchParams({
        From: "whatsapp:+14155238886", // Twilio Sandbox Number
        To: `whatsapp:${adminWhatsApp}`,
        Body: `🔥 *New Harnex Lead!*\n\n👤 *Name:* ${record.name}\n💼 *Company:* ${record.company || 'N/A'}\n🛠️ *Service:* ${record.service || 'N/A'}\n💰 *Budget:* ${record.budget || 'To be discussed'}\n📝 *Requirements:* ${record.message}`
      });

      const twilioRes = await fetch(twilioUrl, {
        method: "POST",
        headers: {
          "Authorization": "Basic " + btoa(`${twilioSid}:${twilioToken}`),
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: bodyParams,
      });
      whatsAppSent = twilioRes.ok;
      if (!twilioRes.ok) {
        console.error("Failed to send WhatsApp message via Twilio:", await twilioRes.text());
      }
    } else {
      console.info("Twilio WhatsApp credentials not fully set up. Skipping WhatsApp notification.");
    }

    return new Response(JSON.stringify({ 
      success: true, 
      email: emailSent ? "Sent successfully" : "Skipped/Failed",
      whatsapp: whatsAppSent ? "Sent successfully" : "Skipped/Failed"
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
})
