import { useEffect, useRef } from 'react';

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
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollerRef.current) return;

    const scroller = scrollerRef.current;
    const scrollerInner = scroller.querySelector('.scroller-inner');

    if (!scrollerInner) return;

    const scrollerContent = Array.from(scrollerInner.children);

    scrollerContent.forEach((item) => {
      const duplicatedItem = item.cloneNode(true);
      // Ensure the duplicated item doesn't have a key (React doesn't like duplicate keys in hydration, 
      // but since this is DOM manipulation post-render, it's generally fine for visual cloning).
      // However, ideally we'd render this in React to avoid hydration mismatches, 
      // but strictly following the existing logic:
      (duplicatedItem as HTMLElement).setAttribute('aria-hidden', 'true');
      scrollerInner.appendChild(duplicatedItem);
    });
  }, []);

  return (
    <section className="py-8 sm:py-10 md:py-12 lg:py-16 bg-muted/30 overflow-hidden">
      <div className="container-wide">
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
      </div>
    </section>
  );
}
