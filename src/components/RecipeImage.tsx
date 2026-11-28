import React, { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { Course } from '../types/models';

interface RecipeImageProps {
  imageAsset: string;
  title: string;
  course: Course;
  className?: string;
}

function getFallbackGradient(title: string, course: Course): [string, string] {
  const lower = title.toLowerCase();
  if (lower.includes('ube') || lower.includes('sapin')) return ['#4A2563', '#834FA3'];
  if (lower.includes('pandan') || lower.includes('tinola')) return ['#2E5434', '#5D8A5E'];
  if (course === 'BREAKFAST') return ['#B45309', '#E08E36'];
  if (course === 'LUNCH_DINNER') return ['#8C2D12', '#C85A28'];
  if (course === 'MERIENDA') return ['#7C4A15', '#C98A2E'];
  return ['#7B3B24', '#D17A47'];
}

export const RecipeImage: React.FC<RecipeImageProps> = ({
  imageAsset,
  title,
  course,
  className = ''
}) => {
  const [failed, setFailed] = useState(false);

  if (!imageAsset || failed) {
    const [from, to] = getFallbackGradient(title, course);
    return (
      <div
        className={`recipe-img-fallback ${className}`}
        style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
        role="img"
        aria-label={title}
      >
        <UtensilsCrossed size={28} />
        <span>{title}</span>
      </div>
    );
  }

  return (
    <img
      src={`/images/dishes/${imageAsset}`}
      alt={title}
      loading="lazy"
      decoding="async"
      className={`recipe-img ${className}`}
      onError={() => setFailed(true)}
    />
  );
};
