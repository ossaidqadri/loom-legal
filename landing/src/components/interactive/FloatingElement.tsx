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
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center p-8">
      <div
        data-animate
        className="absolute top-1/4 left-1/4 opacity-0 transition-opacity duration-700 delay-100 animate-float-slow"
      >
        <img
          src={iconSrc}
          alt="Floating icon"
          className="w-16 h-16 drop-shadow-lg"
        />
      </div>

      <div
        data-animate
        className="opacity-0 transition-opacity duration-700 delay-300 animate-float-medium"
      >
        <img
          src={toolbarSrc}
          alt="Toolbar interface"
          className="max-w-full h-auto drop-shadow-2xl rounded-lg"
        />
      </div>
    </div>
  );
}
