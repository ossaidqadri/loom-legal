import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '@nanostores/react';
import { $cyclingTextState, cyclingTextActions, languages } from '@/state/cycling-text';

export default function CyclingLanguageText() {
  const cyclingState = useStore($cyclingTextState);
  const currentLanguage = languages[cyclingState.currentIndex];

  useEffect(() => {
    // Start cycling when component mounts with optimized timing
    cyclingTextActions.startCycling(2800);
    
    // Cleanup on unmount
    return () => {
      cyclingTextActions.stopCycling();
    };
  }, []);

  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={cyclingState.currentIndex}
        initial={{ 
          opacity: 0,
          scale: 0.9
        }}
        animate={{ 
          opacity: 1,
          scale: 1,
          transition: {
            duration: 0.4,
            ease: [0.23, 1, 0.32, 1]
          }
        }}
        exit={{ 
          opacity: 0,
          scale: 0.9,
          transition: {
            duration: 0.2,
            ease: [0.23, 1, 0.32, 1]
          }
        }}
        className="inline-block whitespace-nowrap"
        style={{
          fontSize: 'inherit',
          fontWeight: 'inherit',
          lineHeight: '1.2',
          letterSpacing: 'inherit',
          verticalAlign: 'baseline',
          minWidth: 'clamp(100px, 12vw, 180px)',
          textAlign: 'center',
          fontFeatureSettings: '"kern" 1, "liga" 1',
          textRendering: 'optimizeLegibility',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
          paddingTop: '0.1em',
          paddingBottom: '0.1em'
        }}
      >
        {currentLanguage.native}
      </motion.span>
    </AnimatePresence>
  );
}