import { useEffect, useRef, useState } from 'react';

interface WireConnection {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

export function IntegrationWires() {
  const [connections, setConnections] = useState<WireConnection[]>([]);
  const [showWires, setShowWires] = useState(true);

  useEffect(() => {
    const checkScreenSize = () => {
      setShowWires(window.innerWidth >= 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  useEffect(() => {
    if (!showWires) return;

    const calculateWirePositions = () => {
      const container = document.querySelector('[data-icon-grid]')?.parentElement;
      const iconGrid = document.querySelector('[data-icon-grid]');
      const logoElement = document.querySelector('[data-logo] img');

      if (!container || !iconGrid || !logoElement) return;

      const containerRect = container.getBoundingClientRect();
      const logoRect = logoElement.getBoundingClientRect();
      const logoCenterX = logoRect.left - containerRect.left + logoRect.width / 2;
      const logoCenterY = logoRect.top - containerRect.top + logoRect.height / 2;

      const newConnections: WireConnection[] = [];

      for (let i = 5; i < 10; i++) {
        const icon = document.querySelector(`[data-icon-index="${i}"] img`);
        if (!icon) continue;

        const iconRect = icon.getBoundingClientRect();
        const iconCenterX = iconRect.left - containerRect.left + iconRect.width / 2;
        const iconCenterY = iconRect.top - containerRect.top + iconRect.height / 2;

        newConnections.push({
          startX: iconCenterX,
          startY: iconCenterY,
          endX: logoCenterX,
          endY: logoCenterY,
        });
      }

      setConnections(newConnections);
    };

    let resizeTimeout: NodeJS.Timeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        requestAnimationFrame(calculateWirePositions);
      }, 150);
    };

    setTimeout(calculateWirePositions, 100);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(resizeTimeout);
    };
  }, [showWires]);

  const generateCurvePath = (conn: WireConnection): string => {
    const controlX = (conn.startX + conn.endX) / 2;
    const controlY = conn.startY + (conn.endY - conn.startY) * 0.6;
    return `M ${conn.startX},${conn.startY} Q ${controlX},${controlY} ${conn.endX},${conn.endY}`;
  };

  if (!showWires || connections.length === 0) return null;

  const container = document.querySelector('[data-icon-grid]')?.parentElement;
  if (!container) return null;

  const containerRect = container.getBoundingClientRect();
  const svgWidth = containerRect.width;
  const svgHeight = containerRect.height;

  return (
    <>
      <svg
        className="absolute pointer-events-none"
        style={{
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          zIndex: 0,
        }}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      >
        <defs>
          <linearGradient id="wireGradientBase" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#055b56" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#055b56" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id="wireGradientOverlay" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#055b56" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#0a7d77" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.45" />
          </linearGradient>
          <radialGradient id="pulseGradient">
            <stop offset="0%" stopColor="#14b8a6" stopOpacity="1" />
            <stop offset="50%" stopColor="#0a7d77" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#055b56" stopOpacity="0" />
          </radialGradient>
        </defs>
        {connections.map((conn, i) => {
          const pathId = `wire-path-${i}`;
          return (
            <g key={i}>
              <path
                id={pathId}
                d={generateCurvePath(conn)}
                stroke="url(#wireGradientBase)"
                strokeWidth="1.2"
                fill="none"
                opacity="1"
              />
              <path
                d={generateCurvePath(conn)}
                stroke="url(#wireGradientOverlay)"
                strokeWidth="0.8"
                fill="none"
                opacity="1"
              />
              <circle r="2.5" fill="url(#pulseGradient)" opacity="0.85">
                <animateMotion
                  dur={`${2.5 + (i % 3) * 0.5}s`}
                  repeatCount="indefinite"
                  begin={`${i * 0.3}s`}
                >
                  <mpath href={`#${pathId}`} />
                </animateMotion>
                <animate
                  attributeName="r"
                  values="2;3.5;2"
                  dur="2.5s"
                  repeatCount="indefinite"
                />
              </circle>
            </g>
          );
        })}
      </svg>
      <div
        className="absolute left-0 right-0 top-0 h-[60px] pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, #f0f2f6, rgba(240, 242, 246, 0))',
          zIndex: 1,
        }}
      />
    </>
  );
}
