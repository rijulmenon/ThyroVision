import { useRef } from 'react'
import { useVideoLoop } from '../hooks/useVideoLoop'

const VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_083109_283f3553-e28f-428b-a723-d639c617eb2b.mp4'

export default function VideoBackground() {
  const videoRef = useRef<HTMLVideoElement>(null)
  useVideoLoop(videoRef)

  return (
    <div
      className="absolute z-0 w-full pointer-events-none overflow-hidden"
      style={{ top: '300px', right: 0, bottom: 0, left: 0 }}
    >
      {/* ── Video ──────────────────────────────────────────────────── */}
      <video
        ref={videoRef}
        src={VIDEO_URL}
        muted
        playsInline
        preload="auto"
        style={{
          opacity: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />

      {/* ── Top fade: white → transparent ──────────────────────────── */}
      <div
        className="absolute inset-x-0 top-0 pointer-events-none"
        style={{
          height: '45%',
          background: 'linear-gradient(to bottom, #ffffff 0%, #ffffff 20%, transparent 100%)',
        }}
      />

      {/* ── Bottom fade: transparent → white ───────────────────────── */}
      <div
        className="absolute inset-x-0 bottom-0 pointer-events-none"
        style={{
          height: '40%',
          background: 'linear-gradient(to top, #ffffff 0%, #ffffff 15%, transparent 100%)',
        }}
      />

      {/* ── Side fades: keep edges clean ───────────────────────────── */}
      <div
        className="absolute inset-y-0 left-0 pointer-events-none"
        style={{ width: '8%', background: 'linear-gradient(to right, #ffffff, transparent)' }}
      />
      <div
        className="absolute inset-y-0 right-0 pointer-events-none"
        style={{ width: '8%', background: 'linear-gradient(to left, #ffffff, transparent)' }}
      />
    </div>
  )
}
