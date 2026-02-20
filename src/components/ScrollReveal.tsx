import { useRef, useEffect, ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealProps {
  children: ReactNode;
  width?: '100%' | 'auto';
  delay?: number;
  duration?: number;
  y?: number;
  stagger?: number;
}

export const ScrollReveal = ({
  children,
  width = 'auto',
  delay = 0,
  duration = 0.8,
  y = 50,
  stagger = 0
}: ScrollRevealProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    gsap.fromTo(
      el,
      { opacity: 0, y: y },
      {
        opacity: 1,
        y: 0,
        duration: duration,
        delay: delay,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%', // Trigger when top of element hits 85% of viewport height
          toggleActions: 'play none none reverse', // Re-play when scrolling back up? sticky behavior might conflict, let's stick to play none none reverse or just play
        },
        stagger: stagger
      }
    );
  }, [delay, duration, y, stagger]);

  return (
    <div ref={ref} style={{ width, opacity: 0 }}>
      {children}
    </div>
  );
};
