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
  const [animationDistance, setAnimationDistance] = useState(0);
  
  useEffect(() => {
    const calculateDistance = () => {
      if (containerRef.current) {
        // Calculate the width of one complete set of companies (1/3 of total since we have triple duplication)
        const containerWidth = containerRef.current.scrollWidth;
        const singleSetWidth = containerWidth / 3;
        console.log('Animation Debug:', {
          containerWidth,
          singleSetWidth,
          totalCompanies: companies.length,
          expectedWidth: singleSetWidth,
          companiesInView: Math.floor(singleSetWidth / 200) // Rough estimate assuming ~200px per logo
        });
        // Use exact 1/3 distance for perfect seamless loop
        setAnimationDistance(singleSetWidth);
      }
    };
    
    // Multiple measurements to ensure images are loaded
    setTimeout(calculateDistance, 100);
    setTimeout(calculateDistance, 500);
    setTimeout(calculateDistance, 1000);
    
    window.addEventListener('resize', calculateDistance);
    return () => window.removeEventListener('resize', calculateDistance);
  }, [companies]);
  
  const CompanyLogo = ({ company }: { company: Company }) => (
    <figure className="flex h-24 lg:h-28 items-center justify-center px-8 py-3 lg:px-12 lg:py-6 opacity-60 hover:opacity-100 transition-opacity mx-4">
      <img
        alt={company.name}
        className="max-w-32 lg:max-w-40 max-h-20 lg:max-h-24 w-auto h-auto object-contain grayscale hover:grayscale-0 transition-all"
        src={company.logo}
        loading="lazy"
      />
    </figure>
  );

  return (
    <section className="w-full px-6 py-16">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-center tracking-tight text-gray-500 opacity-75 mb-8">
          {subtitle}
        </h2>
        
        <div className="relative overflow-hidden">
          <div className="absolute left-0 top-0 h-full w-20 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 h-full w-20 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
          
          <motion.div 
            ref={containerRef}
            className="flex items-center gap-8 py-4"
            animate={animationDistance > 0 ? {
              x: [0, -animationDistance]
            } : {}}
            transition={{
              x: {
                repeat: Infinity,
                repeatType: "loop",
                duration: 8,
                ease: "linear"
              }
            }}
            whileHover={{ animationPlayState: "paused" }}
            style={{ display: "flex" }}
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