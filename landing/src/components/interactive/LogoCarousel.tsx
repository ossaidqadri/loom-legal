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
      <div className="scroller-inner flex gap-8 w-max animate-scroll">
        {logos.map((logo, index) => (
          <div key={index} className="flex items-center justify-center h-9 w-28 grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all">
            <img src={logo} alt={`Client logo ${index + 1}`} className="h-full w-full object-contain" />
          </div>
        ))}
      </div>
    </div>
  );
}
