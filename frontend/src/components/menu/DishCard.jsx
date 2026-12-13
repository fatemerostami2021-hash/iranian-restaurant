import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiPlus } from 'react-icons/fi';
import { motion, useReducedMotion } from 'framer-motion';
import { getDishImageUrl, PLACEHOLDER_IMAGE, cfImage } from '../../services/dishService';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';

export default function DishCard({ dish, highlight, onQuickView, priority = false, index = 0 }) {
  const reduce = useReducedMotion();
  const { i18n, t } = useTranslation();
  const { theme } = useTheme();
  const { addItem } = useCart();
  const isDark = theme === 'dark';
  const [imgSrc, setImgSrc] = useState(getDishImageUrl(dish) || PLACEHOLDER_IMAGE);
  const [cfFailed, setCfFailed] = useState(false);

  const lang = i18n.language;
  const name = dish.name?.[lang] || dish.name?.en || '';
  const description = dish.description?.[lang] || dish.description?.en || '';

  const cardBg = isDark ? 'bg-[#2D2D2D]' : 'bg-white';
  const textColor = isDark ? 'text-white' : 'text-[#111111]';
  const mutedColor = isDark ? 'text-gray-300' : 'text-[#3A3A3A]';
  // description under the dish name: strong dark text on light, bright red on dark
  const descColor = isDark ? 'text-[#FF6B6B]' : 'text-[#2B2B2B]';
  const borderClass = isDark ? 'border-[#3E2723]' : 'border-[#E8DDD0]';
  const priceColor = isDark ? 'text-[#FFD700]' : 'text-[#C62828]';
  const highlightClass = isDark 
    ? 'ring-2 ring-[#FFD700] shadow-lg shadow-[#FFD700]/30 scale-[1.02] border-[#FFD700]' 
    : 'ring-2 ring-[#D32F2F] shadow-lg shadow-[#D32F2F]/30 scale-[1.02] border-[#D32F2F]';
  const btnBg = isDark ? 'bg-[#FFD700] hover:bg-[#F9A825] text-[#1A1A1A]' : 'bg-[#D32F2F] hover:bg-[#B71C1C] text-white';
  const unitBg = isDark ? 'bg-[#1C1C1C]' : 'bg-gray-50';

  const handleAdd = (e) => {
    e.stopPropagation();
    addItem({
      _id: dish._id,
      code: dish.code,
      name: dish.name,
      price: dish.price,
      images: dish.images,        // ← عکس‌ها
      category: dish.category,    // ← دسته‌بندی
    });
  };

  const handleCardClick = () => {
    if (onQuickView) {
      onQuickView(dish);
    }
  };

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.07, ease: 'easeOut' }}
    >
    <div
      id={`dish-${dish._id}`}
      className={`
        ${cardBg} rounded-2xl overflow-hidden shadow-sm transition-all duration-300 border ${borderClass}
        ${highlight ? highlightClass : 'hover:shadow-xl hover:-translate-y-1'}
        cursor-pointer
      `}
      onClick={handleCardClick}
    >
      <div className="aspect-[16/10] sm:aspect-square bg-gray-50 dark:bg-[#1C1C1C] overflow-hidden">
        <img
          src={cfFailed ? imgSrc : cfImage(imgSrc, 640)}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          width="600"
          height="600"
          onError={() => { if (!cfFailed && cfImage(imgSrc, 640) !== imgSrc) setCfFailed(true); else setImgSrc(PLACEHOLDER_IMAGE); }}
        />
      </div>

      <div className="p-4 sm:p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className={`font-extrabold ${textColor} text-[17px] sm:text-base leading-tight line-clamp-2`}>
            {name}
          </h3>
          <span className={`shrink-0 font-black text-lg sm:text-base ${priceColor}`}>
            {dish.price} QR
          </span>
        </div>

        {description && (
          <p className={`text-[14px] sm:text-[13px] font-semibold leading-snug ${descColor} line-clamp-2 mb-3`}>
            {description}
          </p>
        )}

        <div className="flex items-center justify-between gap-2">
          {dish.unit && dish.unit !== '-' && (
            <span className={`text-xs font-bold ${mutedColor} ${unitBg} px-2.5 py-1 rounded-full`}>
              {dish.unit}
            </span>
          )}
          <button
            onClick={handleAdd}
            className={`
              ms-auto flex items-center gap-1.5 text-sm font-bold px-4 py-2 rounded-full 
              transition-all duration-300 hover:scale-105
              ${btnBg}
            `}
            type="button"
          >
            <FiPlus size={16} />
            {t('menu.addToCart')}
          </button>
        </div>
      </div>
    </div>
    </motion.div>
  );
}