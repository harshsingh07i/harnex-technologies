import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronRight } from 'lucide-react';
import hIconLight from '../../assets/h_icon_light.png';

interface NavbarProps {
  onScrollToSection: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onScrollToSection }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', id: 'home' },
    { label: 'Services', id: 'services' },
    { label: 'Projects', id: 'projects' },
    { label: 'AI Solutions', id: 'dashboard' },
    { label: 'Careers', id: 'careers' },
    { label: 'Contact', id: 'contact' }
  ];

  return (
    <div className="flex justify-center pt-4 sm:pt-6 px-3 sm:px-4 fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      <nav 
        className={`bg-white/90 backdrop-blur-md border border-neutral-200/80 rounded-full shadow-lg pl-5 pr-2 py-2 w-full max-w-[850px] relative transition-all duration-300 ${
          scrolled ? 'shadow-xl border-neutral-200 bg-white/95' : ''
        }`}
      >
        <div className="flex items-center justify-between">
          {/* LEFT: Harnex Metallic H Logo */}
          <a 
            href="#home" 
            onClick={(e) => {
              e.preventDefault();
              onScrollToSection('home');
            }}
            className="flex items-center gap-2 font-sans font-bold text-neutral-900 group"
          >
            <img 
              src={hIconLight} 
              alt="Harnex Logo" 
              className="h-8 w-auto object-contain flex-shrink-0"
            />
            <div className="flex flex-col text-left">
              <span className="text-[14px] leading-tight tracking-tight font-extrabold uppercase font-sans">
                Harnex
              </span>
              <span className="text-[8px] leading-none tracking-[0.18em] font-medium text-neutral-400 font-sans uppercase -mt-0.5">
                Technologies
              </span>
            </div>
          </a>

          {/* CENTER LINKS */}
          <div className="hidden md:flex items-center gap-5 text-[12.5px] font-bold text-neutral-500 font-sans">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onScrollToSection(link.id);
                }}
                className="hover:text-neutral-950 transition-colors py-1 relative group"
              >
                {link.label}
                <span className="w-1 h-1 rounded-full bg-neutral-900 absolute bottom-[-4px] left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
            ))}
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-2">
            <a 
              href="https://github.com/harnextechnologies"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-neutral-500 hover:text-neutral-800 transition-colors relative flex items-center justify-center"
              aria-label="GitHub Profile"
            >
              <svg className="w-[18px] h-[18px] fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
            </a>

            <button
              onClick={() => onScrollToSection('contact')}
              className="hidden sm:inline-flex items-center gap-2 pl-4 pr-1.5 py-1.5 text-[11.5px] font-bold text-white bg-[#ef4d23] hover:bg-[#d63b15] rounded-full transition-all duration-200 group"
            >
              Start a Project
              <span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center text-white">
                <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
              </span>
            </button>

            {/* Mobile Hamburger Menu button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 text-neutral-500 hover:text-neutral-800 transition-colors"
              aria-label="Toggle Menu"
            >
              {isOpen ? <X className="w-5 h-5 stroke-[2.2]" /> : <Menu className="w-5 h-5 stroke-[2.2]" />}
            </button>
          </div>
        </div>

        {/* MOBILE NAV DROPDOWN */}
        <AnimatePresence>
          {isOpen && (
            <motion.div 
              className="absolute left-0 right-0 top-[110%] bg-white border border-neutral-200 rounded-2xl p-5 shadow-xl flex flex-col gap-4 mt-2 md:hidden"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex flex-col gap-3 font-sans font-bold text-sm text-neutral-600">
                {navLinks.map((link) => (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setIsOpen(false);
                      onScrollToSection(link.id);
                    }}
                    className="px-2 py-1.5 rounded hover:bg-neutral-50"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
              
              <div className="h-[1px] bg-neutral-100 my-1" />

              <button
                onClick={() => {
                  setIsOpen(false);
                  onScrollToSection('contact');
                }}
                className="w-full py-2.5 bg-[#ef4d23] hover:bg-[#d63b15] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                Start a Project <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </div>
  );
};
