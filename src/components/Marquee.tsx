import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useLanguage } from '@/hooks/useLanguage';

export const Marquee = () => {
  const { t } = useLanguage();
  const contentRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = contentRef.current;
    const wrapper = wrapperRef.current;
    if (!el || !wrapper) return;

    // Clone content to ensure seamless loop
    const clone = el.cloneNode(true);
    wrapper.appendChild(clone);

    const width = el.offsetWidth;

    // Animate
    gsap.to(wrapper.children, {
      x: -width,
      ease: "none",
      duration: 20,
      repeat: -1,
      modifiers: {
        x: gsap.utils.unitize(x => parseFloat(x) % width)
      }
    });

    return () => {
      gsap.killTweensOf(wrapper.children);
      if (wrapper.contains(clone as Node)) {
        wrapper.removeChild(clone as Node);
      }
    };
  }, []);

  const items = [
    "Authentic Maharashtrian",
    "•",
    "Homemade Taste",
    "•",
    "Fresh Ingredients",
    "•",
    "Made with Love",
    "•",
    "Traditional Recipes",
    "•"
  ];

  return (
    <div className="w-full overflow-hidden bg-primary-900 text-almond py-3 sm:py-4 border-y border-amber-500/30">
      <div ref={wrapperRef} className="flex whitespace-nowrap">
        <div ref={contentRef} className="flex items-center gap-8 px-4">
          {items.map((item, i) => (
            <span key={i} className={`text-sm sm:text-base font-display tracking-widest uppercase ${item === '•' ? 'text-amber-500' : 'font-semibold'}`}>
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
