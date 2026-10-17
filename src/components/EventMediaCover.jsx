import React, { useState } from 'react'
import { CategoryIllustration } from './CategoryIllustration'

/**
 * EventMediaCover Component
 * 
 * - Supports authentic event posters when available (posterUrl / imageUrl)
 * - Fallbacks gracefully to lightweight category illustrations if no poster is provided
 *   or if the poster fails to load
 * - Avoids repetitive black overlays and preserves bright Electric Campus visuals
 */
export function EventMediaCover({
  posterUrl,
  imageUrl,
  category = 'Workshops',
  title = 'Event',
  className = 'h-40 sm:h-44 w-full',
}) {
  const [imageError, setImageError] = useState(false)
  const activePoster = !imageError && (posterUrl || imageUrl)

  return (
    <div className={`relative overflow-hidden bg-[#FFF8F0] ${className}`}>
      {activePoster ? (
        <img
          src={activePoster}
          alt={`Poster for ${title}`}
          onError={() => setImageError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      ) : (
        <div className="h-full w-full transition-transform duration-300 group-hover:scale-105">
          <CategoryIllustration category={category} />
        </div>
      )}

      {/* Subtle bottom edge separator (warm border, not a black gradient banner!) */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-[#E8E1D8]/60 pointer-events-none" />
    </div>
  )
}
