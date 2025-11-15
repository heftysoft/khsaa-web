'use client'

import Image from 'next/image'
import { useDisplayableUrl } from '@/hooks/use-displayable-url'

interface EventCardImageProps {
  src: string | null | undefined
  alt: string
  fill?: boolean
  width?: number
  height?: number
  className?: string
  priority?: boolean
}

/**
 * Event card image component that handles storage URLs
 * (generates signed URLs for private bucket files)
 */
export function EventCardImage({ 
  src, 
  alt, 
  fill, 
  width, 
  height, 
  className,
  priority 
}: EventCardImageProps) {
  const { url, loading } = useDisplayableUrl(src)

  if (loading || !url) {
    return null
  }

  if (fill) {
    return (
      <Image
        src={url}
        alt={alt}
        fill
        className={className}
        priority={priority}
      />
    )
  }

  return (
    <Image
      src={url}
      alt={alt}
      width={width}
      height={height}
      className={className}
      priority={priority}
    />
  )
}

