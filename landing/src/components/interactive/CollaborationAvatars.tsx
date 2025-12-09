import { useEffect, useRef } from 'react';

interface Avatar {
  src: string;
  alt: string;
}

interface CollaborationAvatarsProps {
  avatars: Avatar[];
  backgroundSrc?: string;
}

export function CollaborationAvatars({ avatars, backgroundSrc }: CollaborationAvatarsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const avatarElements = container.querySelectorAll('[data-avatar]');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100', 'scale-100');
            entry.target.classList.remove('opacity-0', 'scale-0');
          }
        });
      },
      { threshold: 0.2 }
    );

    avatarElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const positions = [
    { top: '15%', left: '20%', animation: 'animate-avatar-float-1', delay: 'delay-100' },
    { top: '45%', left: '10%', animation: 'animate-avatar-float-2', delay: 'delay-200' },
    { top: '65%', left: '25%', animation: 'animate-avatar-float-3', delay: 'delay-300' },
    { top: '25%', right: '15%', animation: 'animate-avatar-float-2', delay: 'delay-150' },
    { top: '55%', right: '20%', animation: 'animate-avatar-float-1', delay: 'delay-250' },
  ];

  return (
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center">
      {backgroundSrc && (
        <div className="absolute inset-0 flex items-center justify-center">
          <img
            src={backgroundSrc}
            alt="Collaboration background"
            className="max-w-[80%] h-auto opacity-90"
          />
        </div>
      )}

      {avatars.map((avatar, index) => {
        const position = positions[index % positions.length];
        return (
          <div
            key={index}
            data-avatar
            className={`absolute opacity-0 scale-0 transition-all duration-500 ${position.delay} ${position.animation}`}
            style={{
              top: position.top,
              left: position.left,
              right: position.right,
            }}
          >
            <div className="relative">
              <img
                src={avatar.src}
                alt={avatar.alt}
                className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 rounded-full border-2 border-white shadow-lg object-cover"
              />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-green-500 border-2 border-white rounded-full"></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
