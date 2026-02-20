import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { MenuItem } from '@/types';
import { useLanguage } from '@/hooks/useLanguage';

interface MenuCardProps {
  item: MenuItem;
  index: number;
  onAdd: (item: MenuItem) => void;
}


export const MenuCard = ({ item, index, onAdd }: MenuCardProps) => {
  const { t } = useLanguage();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const button = buttonRef.current;
    if (!button || !item.available) return;

    const handleMouseMove = (e: MouseEvent) => {
      const { left, top, width, height } = button.getBoundingClientRect();
      const x = e.clientX - left - width / 2;
      const y = e.clientY - top - height / 2;

      gsap.to(button, {
        x: x * 0.2,
        y: y * 0.2,
        duration: 0.3,
        ease: 'power2.out',
      });

      if (textRef.current) {
        gsap.to(textRef.current, {
          x: x * 0.1,
          y: y * 0.1,
          duration: 0.3,
          ease: 'power2.out',
        });
      }
    };

    const handleMouseLeave = () => {
      gsap.to(button, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
      if (textRef.current) {
        gsap.to(textRef.current, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
      }
    };

    button.addEventListener('mousemove', handleMouseMove);
    button.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      button.removeEventListener('mousemove', handleMouseMove);
      button.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [item.available]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      viewport={{ once: true }}
      className={`rounded-3xl shadow-lg overflow-hidden border transition-all duration-300 ${item.category === 'special'
        ? 'bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-yellow-900/20 dark:to-amber-900/20 border-amber-200/50 dark:border-amber-700/50 hover:shadow-amber-200/50 dark:hover:shadow-amber-900/30'
        : 'bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-white/50 dark:border-gray-700/50 hover:shadow-xl hover:border-primary-200 dark:hover:border-primary-800'
        }`}
      data-testid={`menu-card-${item.id}`}
    >
      {/* Special badge */}
      {item.category === 'special' && (
        <div className="absolute top-0 right-0 z-10">
          <div className="bg-gradient-to-bl from-amber-500 to-yellow-500 text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-2xl shadow-sm">
            ⭐ SPECIAL
          </div>
        </div>
      )}

      {/* Image */}
      <div className="relative h-48 sm:h-56 overflow-hidden group">
        <div className={`absolute inset-0 transition-opacity duration-300 ${item.category === 'special'
          ? 'bg-gradient-to-br from-amber-200/50 to-yellow-200/50'
          : 'bg-gradient-to-br from-orange-100 to-amber-100 dark:from-gray-800 dark:to-gray-700'
          }`} />

        {/* Sheen Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 translate-x-[-200%] group-hover:animate-[sheen_1s_ease-in-out] z-10 pointer-events-none" />

        <img
          src={item.imageBase64 || `/api/menu/${item.id}/image`}
          alt={item.nameEnglish}
          className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${!item.available ? 'grayscale opacity-70' : ''}`}
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/placeholder.svg';
            (e.target as HTMLImageElement).style.display = 'none';
            (e.target as HTMLImageElement).parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center"><svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="text-primary-600 dark:text-primary-400"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="currentColor" opacity="0.3"/><path d="M12 8c-2.2 0-4 1.8-4 4s1.8 4 4 4 4-1.8 4-4-1.8-4-4-4z" fill="currentColor" opacity="0.5"/></svg></div>';
          }}
        />

        {/* Price Tag */}
        <div className="absolute bottom-3 left-3 z-20">
          <div className={`px-4 py-1.5 rounded-full shadow-lg border border-white/20 backdrop-blur-md ${item.category === 'special'
            ? 'bg-amber-500/90 text-white'
            : 'bg-black/70 dark:bg-white/90 text-white dark:text-black'
            }`}>
            <span className="font-bold text-sm tracking-wide">₹{item.price}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className={`text-xl font-display font-bold leading-tight tracking-tight ${!item.available ? 'text-gray-500' : 'text-gray-900 dark:text-gray-50'}`}>
            {item.nameEnglish}
          </h3>
          {!item.available && (
            <span className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-wider border border-red-100 dark:border-red-800">
              Sold Out
            </span>
          )}
        </div>

        {item.nameMarathi && (
          <p className={`text-sm font-medium mb-2 ${!item.available ? 'text-gray-400' : 'text-primary-600 dark:text-primary-400'}`}>
            {item.nameMarathi}
          </p>
        )}

        <p className={`text-xs leading-relaxed mb-5 line-clamp-2 min-h-[2.5em] ${!item.available ? 'text-gray-400' : 'text-gray-500 dark:text-gray-400'}`}>
          {item.description || 'Delicious homemade styled food.'}
        </p>

        <button
          ref={buttonRef}
          onClick={() => item.available && onAdd(item)}
          disabled={!item.available}
          className={`relative w-full py-3.5 rounded-xl font-bold text-sm overflow-hidden transition-all duration-300 group/btn ${!item.available
            ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed border border-gray-200 dark:border-gray-700'
            : item.category === 'special'
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40'
              : 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 shadow-lg shadow-gray-900/20 hover:shadow-gray-900/40 dark:shadow-white/10 dark:hover:shadow-white/20'
            }`}
          data-testid="add-to-cart-btn"
        >
          <span ref={textRef} className="relative z-10 inline-block">
            {!item.available ? 'Not Available' : t('addToCart')}
          </span>
        </button>
      </div>
    </motion.div>
  );
};
