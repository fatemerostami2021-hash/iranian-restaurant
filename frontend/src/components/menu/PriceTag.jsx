// src/components/menu/PriceTag.jsx
// Price of a dish. When the price was changed in the dashboard the previous price stays visible,
// crossed out with a red line, and the new price is shown next to it.
import { useTranslation } from 'react-i18next';

export function hasOldPrice(dish) {
  return typeof dish?.oldPrice === 'number' && dish.oldPrice > 0 && dish.oldPrice !== dish.price;
}

export default function PriceTag({
  dish,
  isDark,
  className = '',
  priceClass = '',
  oldClass = 'text-sm',
  layout = 'stack', // 'stack' = old price above the new one, 'inline' = side by side
}) {
  const { t } = useTranslation();
  const color = isDark ? 'text-[#FFD700]' : 'text-[#C62828]';
  const oldColor = isDark ? 'text-gray-300' : 'text-[#555555]';

  if (!hasOldPrice(dish)) {
    return <span className={`font-black ${color} ${priceClass} ${className}`}>{dish.price} QR</span>;
  }

  return (
    <span className={`inline-flex ${layout === 'stack' ? 'flex-col items-end leading-tight' : 'items-baseline gap-2'} ${className}`}>
      <del
        aria-label={`${t('priceTag.previous')}: ${dish.oldPrice} QR`}
        className={`font-bold ${oldClass} ${oldColor} line-through decoration-red-600 decoration-[2.5px]`}
      >
        {dish.oldPrice} QR
      </del>
      <span className={`font-black ${color} ${priceClass}`}>
        <span className="sr-only">{t('priceTag.now')}: </span>
        {dish.price} QR
      </span>
    </span>
  );
}
