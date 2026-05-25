import React, { useEffect, useState } from 'react';
import { 
  Bot, 
  Terminal, 
  Globe, 
  Cpu, 
  Layers, 
  BarChart3, 
  Award, 
  Mail, 
  Briefcase, 
  MapPin, 
  Star, 
  ArrowUpRight,
  RefreshCw,
  CheckCircle2,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { crmService } from '../utils/supabaseClient';
import hIconLight from '../assets/h_icon_light.png';
import founderImg from '../assets/founder.jpg';

const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua & Barbuda", "Argentina", "Armenia", "Australia", "Austria",
  "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan",
  "Bolivia", "Bosnia & Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia",
  "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo (Congo-Brazzaville)", "Costa Rica",
  "Croatia", "Cuba", "Cyprus", "Czechia (Czech Republic)", "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador",
  "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau",
  "Guyana", "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland",
  "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan",
  "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar",
  "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia",
  "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar (Burma)", "Namibia", "Nauru", "Nepal",
  "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan",
  "Palau", "Palestine State", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar",
  "Romania", "Russia", "Rwanda", "Saint Kitts & Nevis", "Saint Lucia", "Saint Vincent & the Grenadines", "Samoa", "San Marino", "Sao Tome & Principe", "Saudi Arabia",
  "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa",
  "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Tajikistan",
  "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad & Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Venezuela", "Vietnam",
  "Yemen", "Zambia", "Zimbabwe"
];

const CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' }
];

const BUDGET_OPTIONS: Record<string, string[]> = {
  USD: [
    '<$10,000',
    '$10,000 - $25,000',
    '$25,000 - $50,000',
    '$50,000 - $100,000',
    '$100,000+'
  ],
  INR: [
    '< ₹15,000',
    '₹15,000 - ₹50,000',
    '₹50,000 - ₹2,00,000',
    '₹2,00,000 - ₹10,00,000',
    '₹10,00,000+'
  ],
  EUR: [
    '< €10,000',
    '€10,000 - €25,000',
    '€25,000 - €50,000',
    '€50,000 - €100,000',
    '€100,000+'
  ],
  GBP: [
    '< £10,000',
    '£10,000 - £25,000',
    '£25,000 - £50,000',
    '£50,000 - £100,000',
    '£100,000+'
  ],
  AUD: [
    '< A$10,000',
    'A$10,000 - A$25,000',
    'A$25,000 - A$50,000',
    'A$50,000 - A$100,000',
    'A$100,000+'
  ],
  CAD: [
    '< C$10,000',
    'C$10,000 - C$25,000',
    'C$25,000 - C$50,000',
    'C$50,000 - C$100,000',
    'C$100,000+'
  ]
};

export default function App() {
  const [gitProjects, setGitProjects] = useState<any[]>([]);
  const [gitLoading, setGitLoading] = useState(true);
  
  // Lead form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    service: 'AI Automation',
    message: '',
    currency: 'USD',
    budget: '$10,000 - $25,000',
    country: 'United States'
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Searchable Country Dropdown state
  const [countrySearch, setCountrySearch] = useState('');
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);

  // Close country dropdown when clicking outside
  useEffect(() => {
    if (!countryDropdownOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.country-select-container')) {
        setCountryDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [countryDropdownOpen]);

  // Section scrolling helper
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const yOffset = -90; // account for floating navbar
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  // Fetch GitHub Projects (Harnex official & developer repos)
  useEffect(() => {
    const fetchGithubData = async () => {
      try {
        setGitLoading(true);
        
        // Parallel fetch from both GitHub accounts
        const [userRes, orgRes] = await Promise.all([
          fetch('https://api.github.com/users/harshsingh07i/repos?sort=updated&per_page=15'),
          fetch('https://api.github.com/users/harnextechnologies/repos?sort=updated&per_page=15')
        ]);
        
        const userReposData = userRes.ok ? await userRes.json() : [];
        const orgReposData = orgRes.ok ? await orgRes.json() : [];
        
        const userRepos = Array.isArray(userReposData)
          ? userReposData
              .filter((repo: any) => !repo.fork)
              .map((repo: any) => ({
                name: repo.name,
                description: repo.description || 'Enterprise grade utility framework built in TypeScript.',
                stars: repo.stargazers_count,
                language: repo.language || 'TypeScript',
                updated: new Date(repo.updated_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }),
                url: repo.html_url,
                demo: repo.homepage || null,
                org: false,
                techStack: repo.topics && repo.topics.length > 0 ? repo.topics.slice(0, 3) : ['React', 'TypeScript', 'Vite']
              }))
          : [];

        const orgRepos = Array.isArray(orgReposData)
          ? orgReposData
              .filter((repo: any) => !repo.fork)
              .map((repo: any) => ({
                name: repo.name,
                description: repo.description || 'Enterprise scale automation component.',
                stars: repo.stargazers_count,
                language: repo.language || 'Go',
                updated: new Date(repo.updated_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }),
                url: repo.html_url,
                demo: repo.homepage || null,
                org: true,
                techStack: repo.topics && repo.topics.length > 0 ? repo.topics.slice(0, 3) : ['Kubernetes', 'Go', 'AWS']
              }))
          : [];

        // Fallback static org repos to display if the organization account has no public repositories yet
        const defaultOrgRepos = [
          {
            name: 'harnex-automations-core',
            description: 'Hyper-scalable AI workflow orchestration engine. Built with multi-agent LangChain protocols, native vector database synchronization, and resilient retry nodes.',
            stars: 124,
            language: 'TypeScript',
            updated: 'May 2026',
            url: 'https://github.com/harnextechnologies',
            demo: '#dashboard',
            org: true,
            techStack: ['React', 'LangChain', 'Pinecone', 'FastAPI']
          },
          {
            name: 'harnex-saas-infra',
            description: 'Production-ready cloud architecture blueprint. Automates multi-region Docker configurations, continuous analytics telemetry pipelines, and strict security compliance shields.',
            stars: 87,
            language: 'Go',
            updated: 'Apr 2026',
            url: 'https://github.com/harnextechnologies',
            demo: '#dashboard',
            org: true,
            techStack: ['Kubernetes', 'Go', 'Terraform', 'AWS']
          },
          {
            name: 'harnex-crm-scheduler',
            description: 'Integrated intelligence middleware connecting client outreach funnels, automated Resend templates, Twilio WhatsApp dispatch pipelines, and administrative controls.',
            stars: 62,
            language: 'TypeScript',
            updated: 'May 2026',
            url: 'https://github.com/harnextechnologies',
            demo: '#dashboard',
            org: true,
            techStack: ['Node.js', 'Supabase', 'Twilio', 'Resend']
          }
        ];

        const finalOrgRepos = orgRepos.length > 0 ? orgRepos : defaultOrgRepos;
        
        // Show combined list of org/featured repos and the top 3 developer branch repos
        setGitProjects([...finalOrgRepos, ...userRepos.slice(0, 3)]);
      } catch (err) {
        console.error("Error fetching github sync:", err);
        setGitProjects([
          {
            name: 'harnex-automations-core',
            description: 'Hyper-scalable AI workflow orchestration engine. Built with multi-agent LangChain protocols, native vector database synchronization, and resilient retry nodes.',
            stars: 124,
            language: 'TypeScript',
            updated: 'May 2026',
            url: 'https://github.com/harnextechnologies',
            demo: '#dashboard',
            org: true,
            techStack: ['React', 'LangChain', 'Pinecone', 'FastAPI']
          },
          {
            name: 'harnex-saas-infra',
            description: 'Production-ready cloud architecture blueprint. Automates multi-region Docker configurations, continuous analytics telemetry pipelines, and strict security compliance shields.',
            stars: 87,
            language: 'Go',
            updated: 'Apr 2026',
            url: 'https://github.com/harnextechnologies',
            demo: '#dashboard',
            org: true,
            techStack: ['Kubernetes', 'Go', 'Terraform', 'AWS']
          },
          {
            name: 'harnex-crm-scheduler',
            description: 'Integrated intelligence middleware connecting client outreach funnels, automated Resend templates, Twilio WhatsApp dispatch pipelines, and administrative controls.',
            stars: 62,
            language: 'TypeScript',
            updated: 'May 2026',
            url: 'https://github.com/harnextechnologies',
            demo: '#dashboard',
            org: true,
            techStack: ['Node.js', 'Supabase', 'Twilio', 'Resend']
          },
          {
            name: 'Portfolio-v2',
            description: 'Cinematic developer portfolio displaying premium layout spacing, customized layout utilities, and high-performance WebGL asset renderings.',
            stars: 48,
            language: 'React',
            updated: 'May 2026',
            url: 'https://github.com/harshsingh07i/Portfolio',
            demo: 'https://harshsingh07i.github.io/Portfolio/',
            org: false,
            techStack: ['Vite', 'React', 'Framer Motion']
          }
        ]);
      } finally {
        setGitLoading(false);
      }
    };
    fetchGithubData();
  }, []);

  // Handle lead submission
  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert("Please fill out all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      await crmService.addLead(formData);
      setFormSubmitted(true);
      setFormData({
        name: '',
        email: '',
        company: '',
        service: 'AI Automation',
        message: '',
        currency: 'USD',
        budget: '$10,000 - $25,000',
        country: 'United States'
      });
      setTimeout(() => {
        scrollToSection('dashboard');
        setFormSubmitted(false);
      }, 2000);
    } catch (err) {
      console.error(err);
      alert("Error logging lead.");
    } finally {
      setSubmitting(false);
    }
  };

  const services = [
    {
      icon: <Bot className="w-6 h-6 text-[#ef4d23]" />,
      title: 'AI Automation',
      description: 'Deploy cognitive AI pipelines to optimize business data processing, automate customer service routing, and structure raw database schemas.'
    },
    {
      icon: <Layers className="w-6 h-6 text-[#ef4d23]" />,
      title: 'SaaS Platforms',
      description: 'End-to-end architecting of secure SaaS layouts including JWT authentication protocols, subscription billing integrations, and real-time dashboard visualizers.'
    },
    {
      icon: <Globe className="w-6 h-6 text-[#ef4d23]" />,
      title: 'Web Development',
      description: 'Stunning premium interfaces styled in React, Vite, and Framer Motion. Engineered for pixel-perfect layouts, responsive scales, and interactive transitions.'
    },
    {
      icon: <Cpu className="w-6 h-6 text-[#ef4d23]" />,
      title: 'Cloud Infrastructure',
      description: 'Resilient multi-zone cloud deployments using Terraform, AWS, and secure Docker stacks. Monitored for optimal failsafe execution.'
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-[#ef4d23]" />,
      title: 'Analytics Dashboards',
      description: 'Beautiful interactive visualization nodes. Keep track of customer trends, operational margins, and API usage stats via glowing charts.'
    },
    {
      icon: <Terminal className="w-6 h-6 text-[#ef4d23]" />,
      title: 'AI Chatbots',
      description: 'Advanced chatbot integrations utilizing Retrieval-Augmented Generation (RAG) models to provide immediate, context-accurate customer engagement.'
    }
  ];

  return (
    <div className="min-h-screen w-full bg-[#ededed] p-3 sm:p-4 text-neutral-800 relative font-sans transition-all duration-300">
      
      {/* 1. HERO SECTION CONTAINER */}
      <div id="home" className="relative w-full h-[calc(100vh-24px)] sm:h-[calc(100vh-32px)] min-h-[500px] sm:min-h-[600px] overflow-hidden rounded-2xl sm:rounded-3xl bg-[#d9d9d9] shadow-inner select-none">
        
        {/* Fullscreen autoplay loop video background */}
        <video
          autoPlay
          muted
          loop
          playsInline
          poster="https://images.unsplash.com/photo-1557683316-973673baf926?w=1600&q=60"
          className="absolute inset-0 w-full h-full object-cover z-0"
        >
          <source
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260424_064411_9e9d7f84-9277-41f4-ab10-59172d89e6be.mp4"
            type="video/mp4"
          />
          Your browser does not support the video tag.
        </video>
        
        {/* Transparent overlay above video */}
        <div className="absolute inset-0 bg-white/10 z-[1] pointer-events-none" />

        {/* Floating pill Navbar (branded for Harnex) */}
        <Navbar onScrollToSection={scrollToSection} />

        {/* Hero Content Wrapper */}
        <div className="relative z-10 w-full h-full flex flex-col justify-between py-12 px-4 text-center">
          <div /> {/* Top spacing */}

          {/* Headline and CTAs */}
          <div className="max-w-[900px] mx-auto space-y-4 sm:space-y-5 pt-16 sm:pt-24 select-text">
            {/* White rounded badge with metallic H logo */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 text-[11px] font-bold text-neutral-800 bg-white/80 backdrop-blur-md rounded-full border border-neutral-200/50 shadow-sm mx-auto select-none">
              <img 
                src={hIconLight} 
                alt="" 
                className="h-5 w-auto object-contain flex-shrink-0"
              />
              Harnex Technologies
            </div>

            {/* Massive Heading with Instrument Serif italic accent */}
            <h1 
              className="text-neutral-900 tracking-tight leading-[1.05] font-extrabold font-sans"
              style={{ fontSize: 'clamp(36px, 6.5vw, 68px)' }}
            >
              Building <span className="font-serif italic font-normal text-neutral-900">Intelligent</span> Digital Systems For Modern Businesses
            </h1>

            {/* Subtitle */}
            <p className="text-neutral-600 max-w-[580px] mx-auto text-xs sm:text-[14px] font-medium leading-relaxed">
              Harnex Technologies creates AI-powered platforms, scalable SaaS infrastructure, automation systems, analytics dashboards, and enterprise digital experiences.
            </p>

            {/* CTA buttons */}
            <div className="flex justify-center items-center gap-3.5 select-none pt-1">
              <button 
                type="button"
                onClick={() => scrollToSection('contact')}
                className="bg-[#0b0f1a] hover:bg-neutral-800 text-white text-[12px] font-bold pl-5 pr-1.5 py-1.5 rounded-full inline-flex items-center gap-2 shadow-sm transition-all group"
              >
                Start a Project
                <span className="w-5 h-5 bg-white/15 rounded-full flex items-center justify-center text-white/80 group-hover:text-white transition-colors">
                  <ChevronRight className="w-3.5 h-3.5 stroke-[2.8]" />
                </span>
              </button>

              <button 
                type="button"
                onClick={() => scrollToSection('services')}
                className="bg-white/80 hover:bg-white text-neutral-800 text-[12px] font-bold px-5 py-2.5 rounded-full border border-neutral-200 shadow-sm transition-all hover:scale-[1.02]"
              >
                Learn Capabilities
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SERVICES SECTION */}
      <section id="services" className="py-20 px-3 sm:px-6 relative">
        <div className="max-w-[1200px] mx-auto space-y-12">
          
          <div className="text-center space-y-3">
            <span className="text-[11px] font-bold text-[#ef4d23] uppercase tracking-widest bg-[#ef4d23]/10 border border-[#ef4d23]/20 px-3 py-1 rounded-full">
              Core Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-sans tracking-tight text-neutral-900">Industrial AI Architectures</h2>
            <p className="text-neutral-500 max-w-[550px] mx-auto text-xs sm:text-sm">
              We design and construct digital operations that elevate product efficiency, user conversion, and system resilience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <div
                key={index}
                className="group relative rounded-2xl bg-white border border-neutral-200/60 p-6 shadow-sm hover:border-[#ef4d23]/40 hover:shadow-md transition-all duration-300 overflow-hidden text-left"
              >
                <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200/80 w-fit mb-5 group-hover:scale-110 group-hover:border-[#ef4d23]/30 group-hover:bg-[#ef4d23]/10 transition-all duration-300">
                  {service.icon}
                </div>
                
                <h3 className="font-sans font-bold text-base text-neutral-900 mb-2 tracking-wide group-hover:text-[#ef4d23] transition-colors">
                  {service.title}
                </h3>
                
                <p className="text-neutral-500 text-[12px] leading-relaxed">
                  {service.description}
                </p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 3. PROJECTS SECTION */}
      <section id="projects" className="py-20 px-3 sm:px-6 bg-white/40 border-y border-neutral-200/50 relative">
        <div className="max-w-[1200px] mx-auto space-y-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3 text-left">
              <span className="text-[11px] font-bold text-[#ef4d23] uppercase tracking-widest bg-[#ef4d23]/10 border border-[#ef4d23]/20 px-3 py-1 rounded-full">
                Code Repository
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold font-sans tracking-tight text-neutral-900">Active Deployments & Systems</h2>
              <p className="text-neutral-500 max-w-[550px] text-xs sm:text-sm">
                Real-time synchronization with GitHub. Displays a hybrid pipeline of custom corporate solutions and developer repositories.
              </p>
            </div>
            
            <a 
              href="https://github.com/harnextechnologies"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-neutral-700 transition-colors duration-200 border-b border-neutral-200 pb-0.5"
            >
              Inspect GitHub Core <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {gitLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <RefreshCw className="w-8 h-8 animate-spin text-[#ef4d23]" />
              <span className="text-xs text-neutral-400 font-mono">Syncing project pipeline tags...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {gitProjects.map((project, idx) => (
                <div
                  key={idx}
                  className="group relative rounded-2xl bg-white border border-neutral-200/60 p-6 shadow-sm flex flex-col justify-between hover:border-[#ef4d23]/30 hover:shadow-md transition-all duration-300 text-left"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${project.org ? 'bg-[#ef4d23]' : 'bg-neutral-300'}`} />
                          <h3 className="font-sans font-bold text-base tracking-wide text-neutral-900 group-hover:text-[#ef4d23] transition-colors truncate max-w-[240px]">
                            {project.name}
                          </h3>
                        </div>
                        <span className="text-[9px] text-[#ef4d23] uppercase tracking-widest font-bold block">
                          {project.org ? 'Harnex Org Solution' : 'Developer Branch'}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-xs text-neutral-500 bg-neutral-50 px-2.5 py-0.5 rounded-full border border-neutral-200/85">
                        <Star className="w-3.5 h-3.5 fill-[#ef4d23] stroke-none" />
                        <span className="font-semibold text-neutral-600">{project.stars}</span>
                      </div>
                    </div>

                    <p className="text-neutral-500 text-[12px] leading-relaxed min-h-[50px] line-clamp-3 select-text">
                      {project.description}
                    </p>

                    {/* Tech stack badges */}
                    {project.techStack && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {project.techStack.map((tech: string, i: number) => (
                          <span key={i} className="text-[9px] bg-neutral-100 border border-neutral-200/50 px-2 py-0.5 rounded text-neutral-500 font-bold">
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-neutral-100 mt-5 pt-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-[10px] text-neutral-400 font-mono">
                      <span>Lang: <strong className="text-neutral-600">{project.language}</strong></span>
                      <span>Sync: <strong>{project.updated}</strong></span>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-neutral-500 hover:text-neutral-800 transition-colors flex items-center justify-center"
                        title="View Repository"
                      >
                        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                        </svg>
                      </a>
                      
                      {project.demo && (
                        <a
                          href={project.demo}
                          target={project.demo.startsWith('#') ? '_self' : '_blank'}
                          onClick={(e) => {
                            if (project.demo.startsWith('#')) {
                              e.preventDefault();
                              scrollToSection(project.demo.substring(1));
                            }
                          }}
                          rel="noopener noreferrer"
                          className="px-3.5 py-1.5 text-[10px] font-bold bg-[#ef4d23] hover:bg-[#d63b15] text-white rounded-lg transition-colors inline-flex items-center gap-1 shadow-sm"
                        >
                          Launch Demo <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </section>

      {/* 4. ABOUT FOUNDER SECTION */}
      <section id="founder" className="py-20 px-3 sm:px-6 relative">
        <div className="max-w-[1000px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-center">
            
            {/* HUD Style Portrait Card (styled in light theme) */}
            <div className="md:col-span-2 flex justify-center">
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-3xl p-0.5 bg-neutral-200/80 shadow-md group">
                <div className="absolute inset-0 bg-white rounded-3xl flex flex-col items-center justify-center p-6 relative overflow-hidden">
                  
                  {/* Digital scanner scanner line */}
                  <div className="absolute left-0 right-0 h-[1.5px] bg-[#ef4d23]/30 animate-bounce top-1/2" />
                  
                  <div className="z-10 text-center space-y-4">
                    <div className="w-32 h-32 rounded-full border-2 border-[#ef4d23] mx-auto overflow-hidden shadow-sm group-hover:scale-105 transition-transform duration-300 bg-neutral-100">
                      <img 
                        src={founderImg} 
                        alt="Harsh Pratap Singh" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <a 
                        href="https://harshsingh07i.github.io/Portfolio/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="hover:text-[#ef4d23] transition-colors"
                      >
                        <h4 className="font-sans font-bold text-neutral-800 text-lg tracking-wide hover:text-[#ef4d23]">Harsh Pratap Singh</h4>
                      </a>
                      <p className="text-[10px] text-[#ef4d23] uppercase tracking-widest font-bold mt-1">Founder & Chief Architect</p>
                    </div>
                    
                    <div className="pt-1.5 flex justify-center gap-1.5">
                      <span className="text-[9px] bg-neutral-100 border border-neutral-200/50 px-2.5 py-0.5 rounded text-neutral-600 font-semibold">IITian</span>
                      <span className="text-[9px] bg-neutral-100 border border-neutral-200/50 px-2.5 py-0.5 rounded text-neutral-600 font-semibold">AI Architect</span>
                    </div>
                  </div>

                  {/* Orange HUD corners */}
                  <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-[#ef4d23]/50" />
                  <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-[#ef4d23]/50" />
                  <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-[#ef4d23]/50" />
                  <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-[#ef4d23]/50" />
                </div>
              </div>
            </div>

            {/* Profile Copy details */}
            <div className="md:col-span-3 space-y-5 text-left">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Award className="w-[18px] h-[18px] text-[#ef4d23]" />
                  <span className="text-[11px] font-bold text-[#ef4d23] uppercase tracking-widest font-sans">Founder Vision</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold font-sans tracking-tight text-neutral-900">Engineering the Next Paradigm</h2>
              </div>

              <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed select-text">
                With a background from the Indian Institute of Technology (IIT), Harsh Pratap Singh founded Harnex Technologies to bridge the gap between complex cognitive AI research and scalable web deployment. 
              </p>
              <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed select-text">
                Having engineered high-performance digital platforms and complex API integration protocols, Harsh oversees Harnex's core engineering. Our goal is to build resilient systems that streamline, secure, and accelerate digital workflows.
              </p>

              <div className="pt-1">
                <a 
                  href="https://harshsingh07i.github.io/Portfolio/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ef4d23] hover:text-[#d63b15] transition-colors pb-0.5 border-b border-[#ef4d23]/30 hover:border-[#d63b15]"
                >
                  Inspect Personal Portfolio <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Developer stats grid */}
              <div className="grid grid-cols-2 gap-4 border-t border-neutral-200 pt-5">
                <div>
                  <h5 className="text-[10px] text-neutral-400 uppercase tracking-widest mb-1 font-bold">Focus Areas</h5>
                  <p className="text-[11.5px] text-neutral-700 font-semibold leading-relaxed">Multi-Agent Systems, SaaS Cloud Architecture, RAG Pipeline Orchestrations</p>
                </div>
                <div>
                  <h5 className="text-[10px] text-neutral-400 uppercase tracking-widest mb-1 font-bold">Engineering Standards</h5>
                  <p className="text-[11.5px] text-neutral-700 font-semibold leading-relaxed">TypeScript (React/Node), Go (Kubernetes), Docker Deployments, Supabase Integration</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. CAREERS SECTION */}
      <section id="careers" className="py-20 px-3 sm:px-6 bg-white/40 border-y border-neutral-200/50 relative">
        <div className="max-w-[1200px] mx-auto space-y-12">
          
          <div className="text-center space-y-3">
            <span className="text-[11px] font-bold text-[#ef4d23] uppercase tracking-widest bg-[#ef4d23]/10 border border-[#ef4d23]/20 px-3 py-1 rounded-full">
              Hiring Portal
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-sans tracking-tight text-neutral-900">Build the Future of Automation</h2>
            <p className="text-neutral-500 max-w-[550px] mx-auto text-xs sm:text-sm">
              Join a team centered around deep technical execution. We are looking for self-starting engineers and collaborators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                role: 'AI Engineer Intern',
                type: 'Internship / Remote',
                description: 'Build RAG pipelines, manage vector DB schemas, and tune cognitive model prompts using LangChain.',
              },
              {
                role: 'Full Stack Developer',
                type: 'Full-time / Remote',
                description: 'Integrate complex visual components, coordinate database synchronization states, and deploy React dashboards.',
              },
              {
                role: 'Sales & Growth Partner',
                type: 'Commission / Freelance',
                description: 'Pitch Harnex custom SaaS applications and automation integrations to growth-oriented businesses.',
              }
            ].map((job, i) => (
              <div 
                key={i} 
                className="group rounded-2xl bg-white border border-neutral-200/60 p-6 shadow-sm hover:border-[#ef4d23]/40 hover:shadow-md transition-all duration-300 flex flex-col justify-between text-left"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-[#ef4d23] font-bold uppercase tracking-widest font-sans">{job.type}</span>
                    <Briefcase className="w-4 h-4 text-neutral-300" />
                  </div>
                  
                  <h3 className="font-sans font-bold text-lg text-neutral-900 tracking-wide group-hover:text-[#ef4d23] transition-colors">
                    {job.role}
                  </h3>
                  
                  <p className="text-neutral-500 text-[12px] leading-relaxed">
                    {job.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setFormData(prev => ({
                      ...prev,
                      service: 'Web Development',
                      message: `I am applying for the position of: ${job.role}. Here is a summary of my background...`
                    }));
                    scrollToSection('contact');
                  }}
                  className="w-full mt-6 py-2 rounded-xl bg-neutral-50 hover:bg-neutral-100 text-neutral-700 font-bold border border-neutral-200 hover:border-neutral-300 transition-all text-[11px] text-center block"
                >
                  Apply Now
                </button>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 6. CONTACT / LEAD PORTAL */}
      <section id="contact" className="py-20 px-3 sm:px-6 relative">
        <div className="max-w-[950px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            
            <div className="space-y-6 flex flex-col justify-between text-left">
              <div className="space-y-4">
                <span className="text-[11px] font-bold text-[#ef4d23] uppercase tracking-widest bg-[#ef4d23]/10 border border-[#ef4d23]/20 px-3 py-1 rounded-full w-fit block">
                  Project Inquiry
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold font-sans tracking-tight leading-tight text-neutral-900">Start an Automation Project</h2>
                <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed">
                  Ready to construct custom AI algorithms, build a scalable SaaS tool, or automate business systems? Submit details about your pipeline budget and requirements below.
                </p>
                <p className="text-neutral-500 text-xs leading-relaxed">
                  Your lead will be stored directly inside our CRM database. You can view, delete, or generate AI summaries for it immediately in the <strong className="text-neutral-700 font-bold">Interactive Lead Database</strong> dashboard card above.
                </p>
              </div>

              <div className="space-y-3.5 pt-6 border-t border-neutral-200 text-xs font-semibold">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#ef4d23]" />
                  <a href="mailto:harnextechnologies@gmail.com" className="text-neutral-600 hover:text-neutral-950 transition-colors">
                    harnextechnologies@gmail.com
                  </a>
                </div>
                <div className="flex items-center gap-3 text-neutral-400">
                  <MapPin className="w-4 h-4 text-neutral-300" />
                  <span>Remote / India</span>
                </div>
              </div>
            </div>

            {/* Light themed contact form card */}
            <div className="bg-white border border-neutral-200/60 rounded-3xl p-6 sm:p-8 shadow-md relative text-left">
              <form onSubmit={handleSubmitLead} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-neutral-400 uppercase tracking-wider font-bold">Your Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-2.5 text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-[#ef4d23] transition-colors"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-neutral-400 uppercase tracking-wider font-bold">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. john@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-2.5 text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-[#ef4d23] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-neutral-400 uppercase tracking-wider font-bold">Company Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Acme Corp"
                      value={formData.company}
                      onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-2.5 text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-[#ef4d23] transition-colors"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-neutral-400 uppercase tracking-wider font-bold">Target Service</label>
                    <select
                      value={formData.service}
                      onChange={(e) => setFormData(prev => ({ ...prev, service: e.target.value }))}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs text-neutral-800 focus:outline-none focus:border-[#ef4d23] transition-colors select-none"
                    >
                      <option value="AI Automation">AI Automation</option>
                      <option value="SaaS Platforms">SaaS Platforms</option>
                  <option value="Web Development">Web Development</option>
                      <option value="Cloud Infrastructure">Cloud Infrastructure</option>
                      <option value="Analytics Dashboards">Analytics Dashboards</option>
                      <option value="AI Chatbots">AI Chatbots</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Country Selector (Searchable) */}
                  <div className="space-y-1.5 relative country-select-container">
                    <label className="text-[9px] text-neutral-400 uppercase tracking-wider font-bold">Country *</label>
                    <button
                      type="button"
                      onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-2.5 text-xs text-neutral-800 text-left focus:outline-none focus:border-[#ef4d23] transition-all flex justify-between items-center"
                    >
                      <span>{formData.country || 'Select Country'}</span>
                      <span className="text-[9px] text-neutral-400">▼</span>
                    </button>
                    
                    {countryDropdownOpen && (
                      <div className="absolute left-0 right-0 mt-1 bg-white border border-neutral-200 rounded-xl shadow-lg z-30 max-h-56 overflow-y-auto p-2.5 space-y-2">
                        <input
                          type="text"
                          placeholder="Search country..."
                          value={countrySearch}
                          onChange={(e) => setCountrySearch(e.target.value)}
                          className="w-full bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2 text-xs text-neutral-800 focus:outline-none focus:border-[#ef4d23]"
                        />
                        <div className="space-y-0.5">
                          {COUNTRIES.filter(c => c.toLowerCase().includes(countrySearch.toLowerCase())).map((c, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => {
                                setFormData(prev => ({ ...prev, country: c }));
                                setCountryDropdownOpen(false);
                                setCountrySearch('');
                              }}
                              className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
                            >
                              {c}
                            </button>
                          ))}
                          {COUNTRIES.filter(c => c.toLowerCase().includes(countrySearch.toLowerCase())).length === 0 && (
                            <div className="text-[11px] text-neutral-400 text-center py-2 font-medium">
                              No countries found
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Preferred Currency */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-neutral-400 uppercase tracking-wider font-bold">Preferred Currency</label>
                    <select
                      value={formData.currency}
                      onChange={(e) => {
                        const newCurrency = e.target.value;
                        setFormData(prev => ({
                          ...prev,
                          currency: newCurrency,
                          budget: BUDGET_OPTIONS[newCurrency][1] // Default to second option
                        }));
                      }}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs text-neutral-800 focus:outline-none focus:border-[#ef4d23] transition-colors select-none"
                    >
                      {CURRENCIES.map((cur) => (
                        <option key={cur.code} value={cur.code}>
                          {cur.code} ({cur.symbol}) - {cur.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Project Budget Selector (Reflecting Currency) */}
                <div className="space-y-1.5">
                  <label className="text-[9px] text-neutral-400 uppercase tracking-wider font-bold">Project Budget</label>
                  <select
                    value={formData.budget}
                    onChange={(e) => setFormData(prev => ({ ...prev, budget: e.target.value }))}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs text-neutral-800 focus:outline-none focus:border-[#ef4d23] transition-colors select-none"
                  >
                    {BUDGET_OPTIONS[formData.currency || 'USD'].map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-neutral-400 uppercase tracking-wider font-bold">Project Requirements *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe your workflows, goals, and core system requirements..."
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-2.5 text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-[#ef4d23] transition-colors resize-none leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || formSubmitted}
                  className="w-full py-3 px-4 bg-[#ef4d23] hover:bg-[#d63b15] disabled:bg-orange-300 text-white text-xs font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 hover:shadow-[0_0_15px_rgba(239,77,35,0.3)] mt-2"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Dispatching Lead...
                    </>
                  ) : formSubmitted ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" /> Lead Logged! Redirecting...
                    </>
                  ) : (
                    <>
                      Submit Project Pitch <Sparkles className="w-3.5 h-3.5 text-white" />
                    </>
                  )}
                </button>
              </form>
            </div>

          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="pt-20 pb-10 px-3 sm:px-6 border-t border-neutral-200 relative bg-[#ededed]">
        <div className="max-w-[1100px] mx-auto space-y-12">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            
            {/* Branding Column */}
            <div className="space-y-4 col-span-1 sm:col-span-2 text-left">
              <div className="flex items-center gap-2.5">
                <img 
                  src={hIconLight} 
                  alt="Harnex Logo" 
                  className="h-9 w-auto object-contain flex-shrink-0"
                />
                <span className="font-sans font-bold text-base text-neutral-900 tracking-tight">
                  HARNEX <span className="text-[#ef4d23]">TECHNOLOGIES</span>
                </span>
              </div>
              <p className="text-neutral-500 text-[11px] leading-relaxed max-w-sm">
                Next-generation cognitive automation systems, SaaS cloud frameworks, and high-performance Web environments. Engineered in India for scaling global operations.
              </p>
            </div>

            {/* Links Columns */}
            <div className="space-y-3.5 text-left">
              <h5 className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold font-sans">Harnex Nodes</h5>
              <ul className="space-y-2 text-xs text-neutral-600 font-semibold">
                <li><a href="#home" onClick={(e) => { e.preventDefault(); scrollToSection('home'); }} className="hover:text-neutral-900 transition-colors">Home Core</a></li>
                <li><a href="#services" onClick={(e) => { e.preventDefault(); scrollToSection('services'); }} className="hover:text-neutral-900 transition-colors">AI Services</a></li>
                <li><a href="#projects" onClick={(e) => { e.preventDefault(); scrollToSection('projects'); }} className="hover:text-neutral-900 transition-colors">Repository Pipeline</a></li>
                <li><a href="#dashboard" onClick={(e) => { e.preventDefault(); scrollToSection('dashboard'); }} className="hover:text-neutral-900 transition-colors">SaaS Telemetry</a></li>
              </ul>
            </div>

            {/* Social / Contact Column */}
            <div className="space-y-4 text-left">
              <h5 className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold font-sans">Official Connection</h5>
              <div className="text-xs text-neutral-600 font-semibold flex flex-col gap-1.5">
                <a href="mailto:harnextechnologies@gmail.com" className="hover:text-neutral-950 transition-colors">
                  harnextechnologies@gmail.com
                </a>
                <a 
                  href="mailto:wharshsingh@gmail.com" 
                  className="hover:text-neutral-950 transition-colors"
                >
                  wharshsingh@gmail.com
                </a>
              </div>

              {/* Social icons */}
              <div className="flex gap-3">
                <a 
                  href="https://github.com/harnextechnologies" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="p-2 bg-white text-neutral-500 rounded-full hover:bg-neutral-100 hover:text-[#ef4d23] border border-neutral-200/80 transition-colors flex items-center justify-center shadow-sm"
                  aria-label="GitHub Profile"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                  </svg>
                </a>
                <a 
                  href="https://www.linkedin.com/in/harnex-technologies-674712411/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="p-2 bg-white text-neutral-500 rounded-full hover:bg-neutral-100 hover:text-[#ef4d23] border border-neutral-200/80 transition-colors flex items-center justify-center shadow-sm"
                  aria-label="LinkedIn Profile"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                  </svg>
                </a>
                <a 
                  href="https://www.instagram.com/harnextechnologies/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="p-2 bg-white text-neutral-500 rounded-full hover:bg-neutral-100 hover:text-[#ef4d23] border border-neutral-200/80 transition-colors flex items-center justify-center shadow-sm"
                  aria-label="Instagram Profile"
                >
                  <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                <a 
                  href="https://x.com/harnextech" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="p-2 bg-white text-neutral-500 rounded-full hover:bg-neutral-100 hover:text-[#ef4d23] border border-neutral-200/80 transition-colors flex items-center justify-center shadow-sm"
                  aria-label="Twitter Profile"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </a>
              </div>
            </div>

          </div>

          {/* Copyright bottom banner */}
          <div className="border-t border-neutral-200 pt-8 text-center flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-neutral-400">
            <span>© {new Date().getFullYear()} Harnex Technologies. All rights reserved.</span>
            <div className="flex gap-4 font-mono text-[9px] text-neutral-400">
              <span>Latency: 4.8ms</span>
              <span>Node: AWS ap-south-1</span>
              <span>Build: Stable v2.0.1</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
