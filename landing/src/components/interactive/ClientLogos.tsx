import { motion } from "motion/react";

const logos = [
  '/assets/clients/google-cloud-3-transparent.webp',
  '/assets/clients/microsoft-8-transparent.webp',
  '/assets/clients/bahria-university-flat-transparent.webp',
  '/assets/clients/university-central-punjab-transparent.webp',
  '/assets/clients/karachi-bar-transparent.webp',
  '/assets/clients/sindh-bar-council-transparent.webp',
  '/assets/clients/law-student-council-transparent.webp',
  '/assets/clients/logo-mite-resized.webp',
];

export default function ClientLogos() {
  return (
    <section className="py-8 sm:py-10 md:py-12 lg:py-16 overflow-hidden">
      <div className="container-wide">
        <motion.div 
          className="relative overflow-hidden w-full"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <div
            className="flex gap-6 sm:gap-8 md:gap-10 lg:gap-12 w-max animate-scroll hover:[animation-play-state:paused]"
          >
            {[...logos, ...logos].map((logo, index) => (
              <div
                key={index}
                className="flex items-center justify-center h-8 sm:h-10 md:h-12 min-w-[80px] sm:min-w-[100px] md:min-w-[120px] grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
              >
                <img
                  src={logo}
                  alt={`Client ${index + 1}`}
                  className="h-full w-auto object-contain"
                  loading="lazy"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
