import { motion, useInView } from 'motion/react';
import { useRef } from 'react';
import { LucideIcon } from '@/components/ui/LucideIcon';

interface Feature {
  id: string;
  title: string;
  subtitle: string;
  delay: number;
  icon: string;
}

interface Props {
  features?: Feature[];
}

const AnimatedFeatureCards = ({ 
  features = [
    {
      id: "1",
      title: "Design your deal",
      subtitle: "Tailored workflows",
      delay: 0,
      icon: "FileText"
    },
    {
      id: "2", 
      title: "Confirm commitments",
      subtitle: "Real-time updates",
      delay: 1.5,
      icon: "UserCheck"
    },
    {
      id: "3",
      title: "Sign documentation", 
      subtitle: "Digital and compliant",
      delay: 3,
      icon: "PenTool"
    },
    {
      id: "4",
      title: "Finalize transactions",
      subtitle: "Maintaining over lifetime", 
      delay: 4.5,
      icon: "Archive"
    }
  ]
}: Props) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "-100px" });

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          .running-border-card {
            position: relative;
            border: 2px solid transparent;
            background: linear-gradient(white, white) padding-box,
                       linear-gradient(45deg, #d1d5db 25%, transparent 25%, transparent 50%, #d1d5db 50%, #d1d5db 75%, transparent 75%) border-box;
            background-size: 20px 20px;
            animation: running-border-animation 2s linear infinite;
          }
          
          @keyframes running-border-animation {
            0% { background-position: 0 0, 0 0; }
            100% { background-position: 0 0, 20px 20px; }
          }
        `
      }} />
      <section className="py-16 md:py-20 max-w-6xl mx-auto px-6">
      <div className="flex flex-col lg:flex-row items-center gap-12">
        {/* Left side content */}
        <div className="flex-1 text-center lg:text-left">
          <h2 className="text-3xl sm:text-4xl font-medium text-neutral-900 mb-4">
            The all-in-one platform for your private market transactions
          </h2>
          <p className="text-lg text-neutral-600 mb-8">
            Delivering institutional grade transactional infrastructure at scale.
          </p>
          <button className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
            Request a demo →
          </button>
        </div>

        {/* Right side animated cards */}
        <div ref={ref} className="flex-1 flex flex-col gap-4 max-w-sm w-full overflow-hidden">
          {features.map(({ id, title, subtitle, delay, icon }, index) => (
            <div key={id} className="flex flex-col items-center gap-2">
              <div className="relative w-full overflow-hidden">
                {/* Spotlight overlay */}
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none rounded-lg"
                  style={{ zIndex: 25 }}
                  initial={{ opacity: 0, x: "-50%" }}
                  animate={isInView ? [
                    { opacity: 0, x: "-50%" },
                    { opacity: 1, x: "0%" },
                    { opacity: 1, x: "0%" },
                    { opacity: 0, x: "50%" }
                  ] : { opacity: 0, x: "-50%" }}
                  transition={{
                    delay: delay,
                    duration: 3,
                    times: [0, 0.2, 0.8, 1],
                    repeat: Infinity,
                    repeatDelay: 8 - 3,
                    ease: "easeInOut"
                  }}
                />
                
                {/* Animated border highlight */}
                <motion.div 
                  className="absolute inset-0 pointer-events-none"
                  style={{ zIndex: 15 }}
                  initial={{ opacity: 0 }}
                  animate={isInView ? [
                    { opacity: 0 },
                    { opacity: 1 },
                    { opacity: 1 },
                    { opacity: 0 }
                  ] : { opacity: 0 }}
                  transition={{ 
                    delay: delay + 0.3,
                    duration: 2.5,
                    times: [0, 0.1, 0.9, 1],
                    repeat: Infinity,
                    repeatDelay: 8 - 2.5
                  }}
                >
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 100" preserveAspectRatio="none">
                    <motion.rect 
                      x="1" 
                      y="1" 
                      width="298" 
                      height="98" 
                      rx="16" 
                      ry="16" 
                      fill="none" 
                      stroke="#06b6d4" 
                      strokeWidth="2" 
                      strokeDasharray="6,4"
                      initial={{ strokeDashoffset: 1000 }}
                      animate={isInView ? [
                        { strokeDashoffset: 1000 },
                        { strokeDashoffset: 0 },
                        { strokeDashoffset: 0 }
                      ] : { strokeDashoffset: 1000 }}
                      transition={{
                        delay: delay + 0.5,
                        duration: 2,
                        times: [0, 0.6, 1],
                        repeat: Infinity,
                        repeatDelay: 8 - 2,
                        ease: "linear"
                      }}
                    />
                  </svg>
                </motion.div>
                
                {/* Card content with running border */}
                <div 
                  className="flex items-center gap-4 p-4 bg-white rounded-lg shadow-sm relative running-border-card"
                  style={{ zIndex: 10 }}
                >
                  {/* Icon */}
                  <div className="w-8 h-8 flex items-center justify-center">
                    <LucideIcon name={icon} size={24} className="text-neutral-600" />
                  </div>
                  
                  {/* Content with animated checkmark */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <motion.div 
                        className="flex items-center justify-center"
                        initial={{ opacity: 0, x: -10 }}
                        animate={isInView ? [
                          { opacity: 0, x: -10 },
                          { opacity: 1, x: 0 },
                          { opacity: 1, x: 0 }
                        ] : { opacity: 0, x: -10 }}
                        transition={{
                          delay: delay + 2,
                          duration: 0.5,
                          times: [0, 0.5, 1],
                          repeat: Infinity,
                          repeatDelay: 8 - 0.5
                        }}
                      >
                        <LucideIcon name="Check" size={16} className="text-green-600" />
                      </motion.div>
                      <motion.h3 
                        className="font-medium text-neutral-900"
                        initial={{ opacity: 0, x: -5 }}
                        animate={isInView ? [
                          { opacity: 0, x: -5 },
                          { opacity: 1, x: 0 },
                          { opacity: 1, x: 0 }
                        ] : { opacity: 0, x: -5 }}
                        transition={{
                          delay: delay + 2.2,
                          duration: 0.5,
                          times: [0, 0.4, 1],
                          repeat: Infinity,
                          repeatDelay: 8 - 0.5
                        }}
                      >
                        {title}
                      </motion.h3>
                    </div>
                    <p className="text-sm text-neutral-600">{subtitle}</p>
                  </div>
                </div>
              </div>
              
              {index < features.length - 1 && (
                <div className="w-6 h-6 text-neutral-400 mt-2">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
    </>
  );
};

export default AnimatedFeatureCards;