import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { cn } from '@/lib/utils';

const steps = [
  {
    number: '01',
    title: 'Choose your Template',
    description: 'Choose a new template or import files with just a click. Make your contracts effortlessly.',
  },
  {
    number: '02',
    title: 'Make your contract with ease',
    description: 'Use our intuitive drag-and-drop editor, smart tools for legal contracts.',
  },
  {
    number: '03',
    title: 'Export & Share',
    description: 'Easily share and export your contracts effortlessly.',
  },
];

export default function TimelineSteps() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end center"]
  });

  const lineHeight = useTransform(scrollYProgress, [0, 0.8], ["0%", "100%"]);

  return (
    <section className="section-spacing bg-background">
      <div className="container-wide">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
          <div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4 md:mb-4"
            >
              <span className="blur-text">Simplify</span>
              <span className="blur-text"> your</span>
              <span className="blur-text text-gradient"> legal</span>
              <br />
              <span className="blur-text">workflow</span>
            </motion.h2>

            <div ref={containerRef} className="relative mt-8 sm:mt-10 md:mt-12 space-y-8 sm:space-y-10 md:space-y-12">
              {/* Absolute positioning for the connecting line container */}
              <div className="absolute left-4 sm:left-[1.125rem] md:left-5 top-4 sm:top-[1.125rem] md:top-5 bottom-8 w-0.5 bg-muted -z-10">
                <motion.div 
                  className="w-full bg-primary origin-top"
                  style={{ height: lineHeight }}
                />
              </div>

              {steps.map((step, index) => (
                <TimelineItem 
                  key={index} 
                  step={step} 
                  index={index} 
                />
              ))}
            </div>
          </div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <img
              src="/assets/steps/step-image.gif"
              alt="Steps visualization"
              className="w-full h-auto rounded-2xl shadow-2xl"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function TimelineItem({ step, index }: { step: typeof steps[0], index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5, delay: index * 0.2 }}
      className="relative flex gap-4 sm:gap-5 md:gap-6 bg-background/80 backdrop-blur-sm rounded-lg p-2"
    >
      <div className={cn(
        "flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold text-sm sm:text-base md:text-base z-10 transition-colors duration-500",
        "bg-primary/10 text-primary"
      )}>
        {step.number}
      </div>
      
      <div className="pt-1">
        <h3 className="text-base sm:text-lg md:text-xl font-semibold mb-1 sm:mb-2 md:mb-2">{step.title}</h3>
        <p className="text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed">
          {step.description}
        </p>
      </div>
    </motion.div>
  );
}
