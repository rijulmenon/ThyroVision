import { useEffect, useRef } from 'react'

const FADE_DURATION = 0.5   // seconds
const RESTART_DELAY = 100   // ms between end and restart

/**
 * Attaches seamless fade-in / fade-out loop logic to a <video> element.
 *
 * Timeline per loop:
 *   0 ─────── FADE_DURATION   → opacity 0 → 1  (fade in)
 *   ...                        → opacity 1       (hold)
 *   (duration - FADE_DURATION) → opacity 1 → 0  (fade out)
 *   ended                      → wait 100ms, reset, play
 */
export function useVideoLoop(videoRef: React.RefObject<HTMLVideoElement | null>) {
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    // ── rAF loop: update opacity every frame ──────────────────────────────
    const tick = () => {
      if (!video.duration || video.paused) {
        rafRef.current = requestAnimationFrame(tick)
        return
      }

      const t = video.currentTime
      const d = video.duration

      if (t < FADE_DURATION) {
        // Fade in
        video.style.opacity = String(t / FADE_DURATION)
      } else if (t > d - FADE_DURATION) {
        // Fade out
        video.style.opacity = String((d - t) / FADE_DURATION)
      } else {
        video.style.opacity = '1'
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    // ── ended: restart with a brief pause ────────────────────────────────
    const handleEnded = () => {
      video.style.opacity = '0'
      setTimeout(() => {
        video.currentTime = 0
        video.play().catch(() => {/* autoplay blocked — ignore */})
      }, RESTART_DELAY)
    }

    // ── kick off ──────────────────────────────────────────────────────────
    video.style.opacity = '0'
    video.play().catch(() => {/* autoplay blocked — ignore */})
    rafRef.current = requestAnimationFrame(tick)
    video.addEventListener('ended', handleEnded)

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      video.removeEventListener('ended', handleEnded)
    }
  }, [videoRef])
}
