'use client'

import Image from 'next/image'
import { useDisplayableUrl } from '@/hooks/use-displayable-url'

interface ImageWithUrlProps {
  src: string | null | undefined
  alt: string
  width?: number
  height?: number
  fill?: boolean
  className?: string
  [key: string]: any
}

/**
 * Image component that automatically handles storage URLs
 * (generates signed URLs for private bucket files)
 */
export function ImageWithUrl({ 
  src, 
  alt, 
  width, 
  height, 
  fill, 
  className,
  ...props 
}: ImageWithUrlProps) {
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
        {...props}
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
      {...props}
    />
  )
}

