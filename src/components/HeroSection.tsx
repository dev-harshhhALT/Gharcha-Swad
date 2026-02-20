import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { UtensilsCrossed } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

gsap.registerPlugin(ScrollTrigger);

export const HeroSection = () => {
  const { t } = useLanguage();
  const heroRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const subTextRef = useRef<HTMLParagraphElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // Background parallax effect
      gsap.to(bgRef.current, {
        yPercent: 30,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Entrance animations
      tl.from(iconRef.current, {
        y: -50,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
      })
        .from(textRef.current, {
          y: 50,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
        }, '-=0.5')
        .from(subTextRef.current, {
          y: 30,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
        }, '-=0.6');

      // Mouse movement effect for 3D feel
      const handleMouseMove = (e: MouseEvent) => {
        if (!heroRef.current) return;
        const { clientX, clientY } = e;
        const { clientWidth, clientHeight } = heroRef.current;
        const x = (clientX - clientWidth / 2) / clientWidth;
        const y = (clientY - clientHeight / 2) / clientHeight;

        gsap.to(textRef.current, {
          x: x * 20,
          y: y * 20,
          rotationY: x * 10,
          rotationX: -y * 10,
          duration: 1,
          ease: 'power2.out',
        });

        gsap.to(iconRef.current, {
          x: x * 40,
          y: y * 40,
          duration: 1.2,
          ease: 'power2.out',
        });
      };

      window.addEventListener('mousemove', handleMouseMove);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
      };

    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary-50 via-orange-50 to-amber-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900"
    >
      {/* Background Elements */}
      <div ref={bgRef} className="absolute inset-0 pointer-events-none opacity-10 dark:opacity-5">
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-orange-400 blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-48 h-48 rounded-full bg-primary-500 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/4 w-24 h-24 rounded-full bg-amber-300 blur-2xl"></div>
      </div>

      <div className="container mx-auto px-4 z-10 text-center perspective-1000">
        <div ref={iconRef} className="mb-6 inline-block">
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-primary-500 to-orange-500 rounded-3xl flex items-center justify-center shadow-2xl transform rotate-3 mx-auto">
            <UtensilsCrossed size={40} className="text-white sm:w-12 sm:h-12" />
          </div>
        </div>

        <h1
          ref={textRef}
          className="text-5xl sm:text-7xl md:text-8xl font-black mb-6 bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-orange-600 dark:from-primary-400 dark:to-orange-400 leading-tight tracking-tight drop-shadow-sm"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {t('appName')}
        </h1>

        <p
          ref={subTextRef}
          className="text-lg sm:text-2xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto font-medium"
        >
          {t('tagline')}
        </p>

        <div className="mt-10 opacity-0 animate-bounce delay-1000 duration-1000 absolute bottom-20 left-0 right-0">
          <span className="text-xs text-gray-400 uppercase tracking-widest font-display">Scroll to Explore</span>
        </div>
      </div>
    </section>
  );
};
