import { useRef } from 'react'
import { useVideoLoop } from '../hooks/useVideoLoop'

const VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_083109_283f3553-e28f-428b-a723-d639c617eb2b.mp4'

export default function VideoBackground() {
  const videoRef = useRef(null)
  useVideoLoop(videoRef)

  return (
    <div
      className="absolute z-0 w-full pointer-events-none overflow-hidden"
      style={{ top: '280px', right: 0, bottom: 0, left: 0 }}
    >
      <video
        ref={videoRef}
        src={VIDEO_URL}
        muted
        playsInline
        preload="auto"
        style={{ opacity: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />

      {/* top fade — blends into page bg (white or dark) */}
      <div
        className="absolute inset-x-0 top-0 pointer-events-none"
        style={{ height: '50%', background: 'linear-gradient(to bottom, var(--hero-bg) 0%, var(--hero-bg) 15%, transparent 100%)' }}
      />
      {/* bottom fade */}
      <div
        className="absolute inset-x-0 bottom-0 pointer-events-none"
        style={{ height: '45%', background: 'linear-gradient(to top, var(--hero-bg) 0%, var(--hero-bg) 10%, transparent 100%)' }}
      />
      {/* left edge */}
      <div
        className="absolute inset-y-0 left-0 pointer-events-none"
        style={{ width: '10%', background: 'linear-gradient(to right, var(--hero-bg), transparent)' }}
      />
      {/* right edge */}
      <div
        className="absolute inset-y-0 right-0 pointer-events-none"
        style={{ width: '10%', background: 'linear-gradient(to left, var(--hero-bg), transparent)' }}
      />
    </div>
  )
}
