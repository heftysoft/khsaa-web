'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useDisplayableUrl } from '@/hooks/use-displayable-url'

interface AvatarWithUrlProps {
  src: string | null | undefined
  alt: string
  fallback?: string
  className?: string
}

/**
 * Avatar component that automatically handles storage URLs
 * (generates signed URLs for private bucket files)
 */
export function AvatarWithUrl({ src, alt, fallback, className }: AvatarWithUrlProps) {
  const { url, loading } = useDisplayableUrl(src)

  return (
    <Avatar className={className}>
      {!loading && url && <AvatarImage src={url} alt={alt} />}
      <AvatarFallback>
        {fallback || alt.charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  )
}

