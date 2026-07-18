import { useEffect, useRef } from 'react'

const DEFAULT_FALLBACK = '/images/fallback/destination-fallback.webp'

export default function SafeImage({
  src,
  alt,
  fallbackSrc = DEFAULT_FALLBACK,
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  onError,
  ...props
}) {
  const fallbackApplied = useRef(false)
  const imageRef = useRef(null)

  useEffect(() => {
    fallbackApplied.current = false
    if (imageRef.current) imageRef.current.style.visibility = ''
  }, [src])

  const handleError = (event) => {
    const image = event.currentTarget

    if (!fallbackApplied.current && src !== fallbackSrc) {
      fallbackApplied.current = true
      image.src = fallbackSrc
    } else {
      image.style.visibility = 'hidden'
    }

    onError?.(event)
  }

  return (
    <img
      ref={imageRef}
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      onError={handleError}
      {...props}
    />
  )
}
