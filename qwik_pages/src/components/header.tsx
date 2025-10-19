import { component$, useClientEffect$, useSignal, useStyles$ } from "@builder.io/qwik";
import { useLocation } from "@builder.io/qwik-city";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

export interface HeaderProps {
  logo?: {
    src: string;
    alt: string;
  };
  navigation?: Array<{
    title: string;
    url: string;
  }>;
  showCTA?: boolean;
}

export const Header = component$<HeaderProps>(({ 
  logo = { src: "/logo-black.svg", alt: "Lexa" }, 
  navigation = [
    { title: "Features", url: "#" },
    { title: "Pricing", url: "#pricing" },
    { title: "About", url: "/about" },
    { title: "Contact", url: "#newsletter" }
  ], 
  showCTA = true 
}) => {
  const location = useLocation();
  const mobileMenuOpen = useSignal(false);
  useStyles$(`
    :root {
      --header-height: 4rem;
    }
    
    /* Hardware acceleration for GSAP animations */
    #main-header,
    #header-logo,
    #logo-image,
    #cta-button,
    .nav-item,
    .mobile-nav-item {
      will-change: transform, opacity;
      transform: translateZ(0);
      backface-visibility: hidden;
    }
    
    /* Default navbar styling - for white backgrounds with glass effect */
    .navbar {
      border-bottom: 1px solid rgba(115, 115, 115, 0.05);
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.15));
      box-shadow: 
        0 8px 32px rgba(0, 0, 0, 0.2),
        inset 0 1px 0 rgba(255, 255, 255, 0.9),
        inset 0 -1px 0 rgba(255, 255, 255, 0.2);
      border-top: 1px solid rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(20px) saturate(150%);
    }
    
    .navbar a,
    .navbar button,
    .navbar span {
      color: rgb(55, 65, 81);
    }
    
    .navbar a:hover,
    .navbar button:hover {
      color: rgb(17, 24, 39);
    }
    
    .navbar .cta-btn {
      background-color: rgb(13, 148, 136);
      color: white;
    }
    
    .navbar .cta-btn:hover {
      background-color: rgb(15, 118, 110);
    }
    
    .navbar #mobile-menu {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.15));
      border-color: rgba(115, 115, 115, 0.05);
      box-shadow: 
        0 8px 32px rgba(0, 0, 0, 0.2),
        inset 0 1px 0 rgba(255, 255, 255, 0.9);
      border-top: 1px solid rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(20px) saturate(150%);
    }
    
    /* Hero mode - white text on glass background */
    .navbar.hero-mode {
      border-bottom: 1px solid rgba(255, 255, 255, 0.2) !important;
      background-color: rgba(255, 255, 255, 0.1) !important;
    }
    
    .navbar.hero-mode a,
    .navbar.hero-mode button,
    .navbar.hero-mode span {
      color: rgba(255, 255, 255, 0.9) !important;
    }
    
    .navbar.hero-mode a:hover,
    .navbar.hero-mode button:hover {
      color: white !important;
    }
    
    .navbar.hero-mode .cta-btn {
      background-color: rgba(255, 255, 255, 0.2) !important;
      color: white !important;
    }
    
    .navbar.hero-mode .cta-btn:hover {
      background-color: rgba(255, 255, 255, 0.3) !important;
    }
    
    .navbar.hero-mode #mobile-menu {
      background-color: rgba(255, 255, 255, 0.1) !important;
      border-color: rgba(255, 255, 255, 0.2) !important;
    }
  `);

  useClientEffect$(() => {
    // Header Entrance Animation
    const headerTimeline = gsap.timeline();
    
    // Set initial state
    const navbar = document.getElementById('main-header');
    const navItems = document.querySelectorAll('.nav-item');
    
    if (navbar) {
      gsap.set(navbar, { y: -10, opacity: 0 });
      if (navItems.length > 0) {
        gsap.set(navItems, { y: -10, opacity: 0 });
      }
      
      // Header entrance animation
      headerTimeline
        .to(navbar, { 
          y: 0, 
          opacity: 1, 
          duration: 0.6, 
          ease: "power2.out" 
        })
        .to(navItems, { 
          y: 0, 
          opacity: 1, 
          duration: 0.4, 
          stagger: 0.05, 
          ease: "power2.out" 
        }, "-=0.3");
    }

    // Logo Micro-Interaction
    const logo = document.getElementById('header-logo');
    const logoImage = document.getElementById('logo-image');
    
    if (logo && logoImage) {
      logo.addEventListener('mouseenter', () => {
        gsap.to(logoImage, { 
          scale: 1.05, 
          duration: 0.3, 
          ease: "power2.out",
          filter: "drop-shadow(0 0 8px rgba(13, 148, 136, 0.4))"
        });
      });

      logo.addEventListener('mouseleave', () => {
        gsap.to(logoImage, { 
          scale: 1, 
          duration: 0.3, 
          ease: "power2.out",
          filter: "drop-shadow(0 0 0px rgba(13, 148, 136, 0))"
        });
      });
    }

    // CTA Button Micro-Animation
    const ctaButton = document.getElementById('cta-button');
    
    if (ctaButton) {
      ctaButton.addEventListener('mouseenter', () => {
        gsap.to(ctaButton, { 
          scale: 1.05, 
          duration: 0.3, 
          ease: "power2.out",
          boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)"
        });
      });

      ctaButton.addEventListener('mouseleave', () => {
        gsap.to(ctaButton, { 
          scale: 1, 
          duration: 0.3, 
          ease: "power2.out",
          boxShadow: "0 0 0 rgba(0, 0, 0, 0)"
        });
      });
    }

    // Mobile Menu Animation
    const button = document.getElementById('mobile-menu-button');
    const menu = document.getElementById('mobile-menu');
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    
    if (button && menu) {
      button.addEventListener('click', () => {
        if (!mobileMenuOpen.value) {
          // Open menu
          menu.classList.remove('hidden');
          if (mobileNavItems.length > 0) {
            gsap.set(mobileNavItems, { y: -10, opacity: 0 });
            gsap.to(mobileNavItems, { 
              y: 0, 
              opacity: 1, 
              duration: 0.4, 
              stagger: 0.05, 
              ease: "power2.out" 
            });
          }
          mobileMenuOpen.value = true;
        } else {
          // Close menu
          if (mobileNavItems.length > 0) {
            gsap.to(mobileNavItems, { 
              y: -10, 
              opacity: 0, 
              duration: 0.3, 
              stagger: 0.02, 
              ease: "power2.in",
              onComplete: () => {
                menu.classList.add('hidden');
              }
            });
          } else {
            menu.classList.add('hidden');
          }
          mobileMenuOpen.value = false;
        }
      });
    }

    // Scroll-Aware Effects with GSAP ScrollTrigger
    const heroSection = document.querySelector('section');
    if (navbar && heroSection) {
      ScrollTrigger.create({
        trigger: heroSection,
        start: "top 48px",
        end: "bottom 48px",
        onEnter: () => {
          gsap.to(navbar, {
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            duration: 0.3,
            ease: "power2.out"
          });
          navbar.classList.add('hero-mode');
        },
        onLeave: () => {
          gsap.to(navbar, {
            backgroundColor: "rgba(255, 255, 255, 0.25)",
            duration: 0.3,
            ease: "power2.out"
          });
          navbar.classList.remove('hero-mode');
        },
        onEnterBack: () => {
          gsap.to(navbar, {
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            duration: 0.3,
            ease: "power2.out"
          });
          navbar.classList.add('hero-mode');
        },
        onLeaveBack: () => {
          gsap.to(navbar, {
            backgroundColor: "rgba(255, 255, 255, 0.25)",
            duration: 0.3,
            ease: "power2.out"
          });
          navbar.classList.remove('hero-mode');
        }
      });
    }
    
    // Clean up ScrollTrigger on component unmount
    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  });

  return (
    <header className="navbar sticky left-0 top-0 z-[110] flex w-full flex-col backdrop-blur-xl transition-all duration-300" id="main-header">
      <div className="flex h-12 bg-transparent">
        <div className="flex justify-between items-center w-full px-4 md:grid md:grid-cols-[1fr_max-content_1fr] md:place-items-center">
          {/* Logo */}
          <a href="/home" className="flex items-center md:justify-self-start pr-2" id="header-logo">
            <img 
              src={logo.src} 
              alt={logo.alt} 
              className="h-6 w-auto sm:h-8" 
              id="logo-image"
            />
            <span className="hidden text-lg sm:text-xl font-bold transition-colors" id="logo-text">{logo.alt}</span>
          </a>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8" id="desktop-nav">
            {navigation.map((item, index) => (
              <a 
                key={index}
                href={item.url}
                className={`text-sm font-medium transition-colors nav-item ${location.url.pathname === item.url ? 'font-bold' : ''}`}
              >
                {item.title}
              </a>
            ))}
          </nav>
          
          {/* CTA and Mobile Menu */}
          <div className="flex items-center gap-3 md:justify-self-end">
            {showCTA && (
              <>
                <a 
                  href="/auth/login"
                  className="hidden sm:inline-flex px-4 py-2 text-sm font-medium transition-colors"
                >
                  Log In
                </a>
                <a 
                  href="/auth/login"
                  className="cta-btn hidden sm:inline-flex px-4 py-2 text-sm font-medium rounded-lg transition-all"
                  id="cta-button"
                >
                  Get Started Today
                </a>
              </>
            )}
            
            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 ml-2 transition-colors"
              id="mobile-menu-button"
              aria-label="Toggle menu"
              onClick$={() => {
                mobileMenuOpen.value = !mobileMenuOpen.value;
              }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Navigation */}
      <div className={`md:hidden border-t transition-all ${mobileMenuOpen.value ? '' : 'hidden'}`} id="mobile-menu">
        <div className="container mx-auto px-6 py-4 space-y-3">
          {navigation.map((item, index) => (
            <a 
              key={index}
              href={item.url}
              className="block text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors mobile-nav-item"
            >
              {item.title}
            </a>
          ))}
          {showCTA && (
            <>
              <a 
                href="/auth/login"
                className="block w-full px-4 py-2 text-sm font-medium text-neutral-700 hover:text-neutral-900 transition-colors text-center mt-4 border border-neutral-300 rounded-lg"
              >
                Log In
              </a>
              <a 
                href="/auth/login"
                className="block w-full px-4 py-2 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors text-center mt-2"
              >
                Get Started Today
              </a>
            </>
          )}
        </div>
      </div>
    </header>
  );
});