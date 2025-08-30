import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface Company {
  id: string;
  name: string;
  logo: string;
  url?: string;
}

interface AnimatedCompaniesProps {
  subtitle?: string;
  companies?: Company[];
}

const AnimatedCompanies: React.FC<AnimatedCompaniesProps> = ({ 
  subtitle = "Join 4,000+ companies already growing",
  companies = [
    {
      id: "1",
      name: "Google Cloud",
      logo: "/company-logos/google-cloud-3-transparent.webp"
    },
    {
      id: "2",
      name: "Microsoft",
      logo: "/company-logos/microsoft-8-transparent.webp"
    },
    {
      id: "3",
      name: "Bahria University",
      logo: "/company-logos/bahria-university-flat-transparent.webp"
    },
    {
      id: "4",
      name: "University of Central Punjab",
      logo: "/company-logos/university-central-punjab-transparent.webp"
    },
    {
      id: "5",
      name: "Sindh Bar Council",
      logo: "/company-logos/sindh-bar-council-transparent.webp"
    },
    {
      id: "6",
      name: "Karachi Bar",
      logo: "/company-logos/karachi-bar-transparent.webp"
    },
    {
      id: "7",
      name: "Law Student Council",
      logo: "/company-logos/law-student-council-transparent.webp"
    },
    {
      id: "8",
      name: "MITE",
      logo: "/company-logos/logo-mite-resized.webp"
    }
  ]
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isClient, setIsClient] = useState(false);
  const [animationDistance, setAnimationDistance] = useState(0);
  
  useEffect(() => {
    setIsClient(true);
    
    const calculateDistance = () => {
      if (containerRef.current && isClient) {
        const containerWidth = containerRef.current.scrollWidth;
        const singleSetWidth = containerWidth / 3;
        setAnimationDistance(singleSetWidth);
      }
    };
    
    if (isClient) {
      const timer = setTimeout(calculateDistance, 100);
      window.addEventListener('resize', calculateDistance);
      return () => {
        clearTimeout(timer);
        window.removeEventListener('resize', calculateDistance);
      };
    }
  }, [companies, isClient]);
  
  const CompanyLogo = ({ company }: { company: Company }) => (
    <figure className="flex h-16 sm:h-20 lg:h-28 items-center justify-center px-4 py-2 sm:px-6 sm:py-3 lg:px-12 lg:py-6 opacity-60 hover:opacity-100 transition-opacity mx-2 sm:mx-4">
      <img
        alt={company.name}
        className="max-w-20 sm:max-w-28 lg:max-w-40 max-h-12 sm:max-h-16 lg:max-h-24 w-auto h-auto object-contain grayscale hover:grayscale-0 transition-all"
        src={company.logo}
        loading="lazy"
      />
    </figure>
  );

  return (
    <section className="w-full px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-center text-sm sm:text-base tracking-tight text-gray-500 opacity-75 mb-8 px-4">
          {subtitle}
        </h2>
        
        <div className="relative overflow-hidden">
          <div className="absolute left-0 top-0 h-full w-12 sm:w-20 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 h-full w-12 sm:w-20 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
          
          <motion.div 
            ref={containerRef}
            className="flex items-center gap-4 sm:gap-8 py-4"
            animate={isClient && animationDistance > 0 ? {
              x: [0, -animationDistance]
            } : {}}
            transition={{
              x: {
                repeat: Infinity,
                repeatType: "loop",
                duration: animationDistance > 0 ? Math.max(15, animationDistance / 50) : 15,
                ease: "linear"
              }
            }}
            whileHover={{ animationPlayState: "paused" }}
            style={{ 
              display: "flex",
              opacity: isClient ? 1 : 0,
              transition: "opacity 0.3s ease"
            }}
          >
            {companies.concat(companies, companies).map((company, index) => (
              <CompanyLogo key={`${company.id}-${index}`} company={company} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AnimatedCompanies;