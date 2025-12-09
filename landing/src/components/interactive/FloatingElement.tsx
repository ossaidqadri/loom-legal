import { useEffect, useRef } from 'react';

interface FloatingElementProps {
  iconSrc: string;
  toolbarSrc: string;
}

export function FloatingElement({ iconSrc, toolbarSrc }: FloatingElementProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const elements = container.querySelectorAll('[data-animate]');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100');
            entry.target.classList.remove('opacity-0');
          }
        });
      },
      { threshold: 0.2 }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center p-4 sm:p-6 md:p-8">
      <div
        data-animate
        className="opacity-0 transition-opacity duration-700 delay-100 relative"
      >
        <img
          src={toolbarSrc}
          alt="Toolbar interface"
          className="max-w-full h-auto drop-shadow-2xl rounded-lg"
        />
      </div>

      <div
        data-animate
        className="absolute top-1/3 left-1/4 opacity-0 transition-opacity duration-700 delay-500 animate-drag-drop"
      >
        <img
          src={iconSrc}
          alt="Dragging Word icon"
          className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 drop-shadow-xl"
        />
      </div>
    </div>
  );
}
