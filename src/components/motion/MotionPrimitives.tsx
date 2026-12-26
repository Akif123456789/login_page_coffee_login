import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

/* 18. Global SVG Filters for Liquid Distortion */
export function SvgFilters() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none"
    >
      <defs>
        <filter id="liquid-distort">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.025 0.04"
            numOctaves="2"
            result="noise"
          >
            <animate
              attributeName="baseFrequency"
              dur="4.5s"
              values="0.022 0.035;0.035 0.055;0.022 0.035"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="7"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}

/* 42. Scroll Progress Animation */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-dark-surface-container-lowest/60 pointer-events-none"
    >
      <div
        className="h-full origin-left animated-gradient-bar"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

/* 15. Cursor-follow Animation */
export function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!hasFinePointer || reduced) return;

    let targetX = -400;
    let targetY = -400;
    let curX = -400;
    let curY = -400;
    let ringX = -400;
    let ringY = -400;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      curX += (targetX - curX) * 0.1;
      curY += (targetY - curY) * 0.1;
      ringX += (targetX - ringX) * 0.24;
      ringY += (targetY - ringY) * 0.24;

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${curX - 210}px, ${curY - 210}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX - 16}px, ${ringY - 16}px, 0)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div
        ref={glowRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-[420px] h-[420px] rounded-full pointer-events-none z-10 hidden md:block"
        style={{
          background:
            'radial-gradient(circle, rgba(0,227,253,0.11) 0%, rgba(255,107,26,0.06) 42%, transparent 72%)',
          willChange: 'transform',
        }}
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-8 h-8 rounded-full border border-dark-secondary-container/40 pointer-events-none z-40 hidden md:block"
        style={{
          boxShadow: '0 0 14px rgba(0,227,253,0.22)',
          willChange: 'transform',
        }}
      />
    </>
  );
}

/* 47. Grain Texture Animation */
export function GrainOverlay() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none grain-overlay opacity-[0.045]"
    />
  );
}

/* 2. Coffee Steam Animation */
export function CoffeeSteam({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex items-end justify-center gap-2 ${className}`}
    >
      {[0, 0.9, 1.8].map((delay, idx) => (
        <svg
          key={idx}
          width="18"
          height="54"
          viewBox="0 0 18 54"
          fill="none"
          className="steam-wisp"
          style={{ animationDelay: `${delay}s` }}
        >
          <path
            d="M9 52C3 41 15 31 9 20C3 10 12 5 9 2"
            stroke={idx === 1 ? 'rgba(0,227,253,0.5)' : 'rgba(255,181,150,0.48)'}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      ))}
    </div>
  );
}

/* 28. Floating Particle Animation */
const PARTICLE_SEEDS = [
  { left: '8%', bottom: '10%', size: 4, duration: 9, delay: 0, drift: 20, color: '#FF6B1A' },
  { left: '18%', bottom: '16%', size: 3, duration: 11, delay: 1.4, drift: -18, color: '#00E3FD' },
  { left: '29%', bottom: '6%', size: 5, duration: 12, delay: 2.8, drift: 26, color: '#FFB596' },
  { left: '42%', bottom: '12%', size: 3, duration: 8.5, delay: 0.6, drift: -14, color: '#00E3FD' },
  { left: '54%', bottom: '8%', size: 4, duration: 10.5, delay: 3.1, drift: 22, color: '#FF6B1A' },
  { left: '66%', bottom: '18%', size: 3, duration: 9.5, delay: 1.8, drift: -24, color: '#BDF4FF' },
  { left: '78%', bottom: '10%', size: 5, duration: 13, delay: 0.9, drift: 16, color: '#00E3FD' },
  { left: '89%', bottom: '14%', size: 4, duration: 10, delay: 2.2, drift: -16, color: '#FF6B1A' },
  { left: '24%', bottom: '28%', size: 3, duration: 11.5, delay: 4.1, drift: 14, color: '#FFB596' },
  { left: '72%', bottom: '26%', size: 3, duration: 10.8, delay: 3.6, drift: -18, color: '#00E3FD' },
];

export function FloatingParticles() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none"
    >
      {PARTICLE_SEEDS.map((p, idx) => (
        <span
          key={idx}
          className="absolute rounded-full floating-particle"
          style={
            {
              left: p.left,
              bottom: p.bottom,
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              boxShadow: `0 0 10px ${p.color}`,
              '--duration': `${p.duration}s`,
              '--delay': `${p.delay}s`,
              '--drift-x': `${p.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/* 19. Morphing Orbs & 29. Smoke Plumes */
export function MorphingOrbs() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none"
    >
      <div className="absolute -top-24 right-[8%] w-72 h-72 bg-dark-secondary-container/12 morph-orb smoke-plume" />
      <div
        className="absolute -bottom-24 left-[6%] w-80 h-80 bg-dark-primary-container/14 morph-orb smoke-plume"
        style={{ animationDelay: '-5s' }}
      />
    </div>
  );
}

/* 1. Parallax Scrolling & 44. Parallax Image Layers */
export function useScrollOffset() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        setScrollY(window.scrollY || 0);
        rafId = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return scrollY;
}

/* 6. Scroll-triggered Animation & 7. Stagger Animation */
interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'scale';
}

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const initialTransform =
    direction === 'left'
      ? 'translateX(-28px)'
      : direction === 'right'
        ? 'translateX(28px)'
        : direction === 'scale'
          ? 'scale(0.94)'
          : 'translateY(26px)';

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : initialTransform,
        filter: visible ? 'blur(0px)' : 'blur(6px)',
        transition: `opacity 640ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 640ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, filter 640ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* 41. Counter Animation */
export function AnimatedCounter({
  value,
  suffix = '',
  prefix = '',
  duration = 900,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
}) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasStarted = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const run = (from: number, to: number) => {
      const start = performance.now();
      let rafId = 0;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(Math.round(from + (to - from) * eased));
        if (t < 1) {
          rafId = window.requestAnimationFrame(step);
        }
      };
      rafId = window.requestAnimationFrame(step);
      return () => window.cancelAnimationFrame(rafId);
    };

    if (!hasStarted.current) {
      if (typeof IntersectionObserver === 'undefined') {
        hasStarted.current = true;
        prevRef.current = value;
        return run(0, value);
      }
      let cleanup: (() => void) | undefined;
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            hasStarted.current = true;
            prevRef.current = value;
            cleanup = run(0, value);
            observer.disconnect();
          }
        },
        { threshold: 0.2 },
      );
      observer.observe(el);
      return () => {
        observer.disconnect();
        cleanup?.();
      };
    }

    const from = prevRef.current;
    prevRef.current = value;
    if (from !== value) {
      return run(from, value);
    }
  }, [value, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/* 3. Kinetic Typography + 4. Text Reveal */
export function KineticText({
  text,
  className = '',
  highlightLast = false,
}: {
  text: string;
  className?: string;
  highlightLast?: boolean;
}) {
  const words = text.split(' ');
  return (
    <span className={className}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className={`kinetic-word text-reveal mr-[0.26em] last:mr-0 ${
            highlightLast && idx === words.length - 1
              ? 'animated-gradient-text'
              : ''
          }`}
          style={{ animationDelay: `${idx * 65}ms` }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
