import { useEffect, useRef } from 'react';

interface LogoCarouselProps {
  logos: string[];
  speed?: number;
}

export function LogoCarousel({ logos, speed = 40 }: LogoCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollerRef.current) return;

    const scroller = scrollerRef.current;
    const scrollerInner = scroller.querySelector('.scroller-inner');

    if (!scrollerInner) return;

    const scrollerContent = Array.from(scrollerInner.children);

    scrollerContent.forEach((item) => {
      const duplicatedItem = item.cloneNode(true);
      scrollerInner.appendChild(duplicatedItem);
    });
  }, []);

  return (
    <div ref={scrollerRef} className="scroller relative overflow-hidden">
      <div className="scroller-inner flex gap-6 sm:gap-8 md:gap-10 lg:gap-12 w-max animate-scroll">
        {logos.map((logo, index) => (
          <div key={index} className="flex items-center justify-center h-8 sm:h-10 md:h-12 min-w-[80px] sm:min-w-[100px] md:min-w-[120px] grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300">
            <img
              src={logo}
              alt={`Client ${index + 1}`}
              className="h-full w-auto object-contain"
              loading="lazy"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
