import { useEffect, useRef } from 'react';

export function ScrollBikeBackground() {
  const bikeRef = useRef<HTMLDivElement>(null);
  const rearWheelRef = useRef<SVGGElement>(null);
  const frontWheelRef = useRef<SVGGElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) return;

    let frameId = 0;

    const updatePosition = () => {
      frameId = 0;
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(Math.max(scrollTop / maxScroll, 0), 1) : 0;

      const viewportWidth = window.innerWidth;
      const bikeWidth = viewportWidth < 640 ? 170 : 280;
      const startX = -bikeWidth * 0.45;
      const endX = viewportWidth - bikeWidth * 0.55;
      const x = startX + progress * (endX - startX);
      const bobY = Math.sin(progress * Math.PI * 28) * 2.5;
      const wheelRotation = progress * 1440;

      if (bikeRef.current) {
        bikeRef.current.style.transform = `translate3d(${x.toFixed(2)}px, ${bobY.toFixed(2)}px, 0)`;
      }

      if (rearWheelRef.current) {
        rearWheelRef.current.style.transform = `rotate(${wheelRotation.toFixed(1)}deg)`;
      }

      if (frontWheelRef.current) {
        frontWheelRef.current.style.transform = `rotate(${wheelRotation.toFixed(1)}deg)`;
      }

      if (trailRef.current) {
        trailRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    };

    const handleScroll = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(updatePosition);
      }
    };

    updatePosition();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    window.visualViewport?.addEventListener('resize', handleScroll);

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      window.visualViewport?.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle horizon/road line near the bottom */}
      <div className="absolute bottom-[max(3rem,env(safe-area-inset-bottom))] left-0 right-0 h-px bg-lichen/25 sm:bottom-20" />
      <div
        ref={trailRef}
        className="absolute bottom-[max(3rem,env(safe-area-inset-bottom))] left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-orange/5 via-orange/35 to-orange/60 sm:bottom-20"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* Scroll-driven motorcycle */}
      <div
        ref={bikeRef}
        className="absolute bottom-[max(3rem,env(safe-area-inset-bottom))] left-0 w-[170px] opacity-[0.16] will-change-transform sm:bottom-20 sm:w-[280px]"
        style={{ transform: 'translate3d(-76px, 0, 0)' }}
      >
        <svg
          viewBox="0 0 280 150"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full overflow-visible"
        >
          {/* Headlight beam */}
          <path
            d="M235 55 L295 40 L295 76 Z"
            fill="url(#headlightGlow)"
          />

          {/* Exhaust smoke / speed streaks */}
          <line x1="-22" y1="104" x2="20" y2="104" stroke="#F26A21" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.6" />
          <line x1="-38" y1="112" x2="8" y2="112" stroke="#EAE6D6" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.4" />

          {/* Rear wheel */}
          <g
            ref={rearWheelRef}
            style={{ transformOrigin: '60px 110px' }}
          >
            <circle cx="60" cy="110" r="32" stroke="#EAE6D6" strokeWidth="7" />
            <circle cx="60" cy="110" r="24" stroke="#F26A21" strokeWidth="2" strokeDasharray="10 6" />
            <circle cx="60" cy="110" r="6" fill="#F26A21" />
            <line x1="60" y1="82" x2="60" y2="138" stroke="#B4B5A4" strokeWidth="2" />
            <line x1="32" y1="110" x2="88" y2="110" stroke="#B4B5A4" strokeWidth="2" />
            <line x1="40" y1="90" x2="80" y2="130" stroke="#B4B5A4" strokeWidth="1.8" />
            <line x1="80" y1="90" x2="40" y2="130" stroke="#B4B5A4" strokeWidth="1.8" />
          </g>

          {/* Front wheel */}
          <g
            ref={frontWheelRef}
            style={{ transformOrigin: '218px 110px' }}
          >
            <circle cx="218" cy="110" r="32" stroke="#EAE6D6" strokeWidth="7" />
            <circle cx="218" cy="110" r="24" stroke="#F26A21" strokeWidth="2" strokeDasharray="10 6" />
            <circle cx="218" cy="110" r="6" fill="#F26A21" />
            <line x1="218" y1="82" x2="218" y2="138" stroke="#B4B5A4" strokeWidth="2" />
            <line x1="190" y1="110" x2="246" y2="110" stroke="#B4B5A4" strokeWidth="2" />
            <line x1="198" y1="90" x2="238" y2="130" stroke="#B4B5A4" strokeWidth="1.8" />
            <line x1="238" y1="90" x2="198" y2="130" stroke="#B4B5A4" strokeWidth="1.8" />
          </g>

          {/* Swingarm & exhaust */}
          <path
            d="M24 106 L94 108 L128 96"
            stroke="#B4B5A4"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M60 110 L114 96"
            stroke="#EAE6D6"
            strokeWidth="4.5"
            strokeLinecap="round"
          />

          {/* Engine block */}
          <rect x="114" y="72" width="44" height="32" rx="6" fill="#2B3222" stroke="#EAE6D6" strokeWidth="3" />
          <line x1="122" y1="81" x2="150" y2="81" stroke="#B4B5A4" strokeWidth="2" />
          <line x1="122" y1="88" x2="150" y2="88" stroke="#B4B5A4" strokeWidth="2" />
          <line x1="122" y1="95" x2="150" y2="95" stroke="#B4B5A4" strokeWidth="2" />

          {/* Frame & fuel tank */}
          <path
            d="M72 64 L118 68 L172 52 L152 96 L114 96 Z"
            fill="#20241D"
            stroke="#EAE6D6"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Fuel tank */}
          <path
            d="M126 52 C142 36, 174 36, 188 52 L176 66 L124 64 Z"
            fill="#F26A21"
            stroke="#EAE6D6"
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* Seat */}
          <path
            d="M62 56 C78 54, 102 58, 124 58 L120 68 L64 66 Z"
            fill="#2B3222"
            stroke="#EAE6D6"
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* Rear fender */}
          <path
            d="M32 82 C44 68, 72 66, 88 80"
            stroke="#EAE6D6"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Front fork & handlebars */}
          <path
            d="M178 34 L218 110"
            stroke="#EAE6D6"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M164 34 L182 34 L190 26"
            stroke="#EAE6D6"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Front fender */}
          <path
            d="M192 78 C206 70, 226 70, 238 80"
            stroke="#EAE6D6"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Headlight */}
          <circle cx="206" cy="54" r="9" fill="#EAE6D6" />
          <circle cx="209" cy="54" r="5" fill="#F26A21" />

          <defs>
            <linearGradient id="headlightGlow" x1="215" y1="58" x2="295" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F26A21" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F26A21" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}
