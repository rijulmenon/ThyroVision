import { useEffect, useRef } from 'react'

const FADE_DURATION = 0.5  // seconds
const RESTART_DELAY = 100  // ms

/**
 * Seamless fade-in / fade-out video loop via requestAnimationFrame.
 * Attach to any <video> ref — no CSS transitions needed.
 */
export function useVideoLoop(videoRef) {
  const rafRef = useRef(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const tick = () => {
      if (!video.duration || video.paused) {
        rafRef.current = requestAnimationFrame(tick)
        return
      }
      const t = video.currentTime
      const d = video.duration

      if (t < FADE_DURATION) {
        video.style.opacity = String(t / FADE_DURATION)
      } else if (t > d - FADE_DURATION) {
        video.style.opacity = String((d - t) / FADE_DURATION)
      } else {
        video.style.opacity = '1'
      }
      rafRef.current = requestAnimationFrame(tick)
    }

    const handleEnded = () => {
      video.style.opacity = '0'
      setTimeout(() => {
        video.currentTime = 0
        video.play().catch(() => {})
      }, RESTART_DELAY)
    }

    video.style.opacity = '0'
    video.play().catch(() => {})
    rafRef.current = requestAnimationFrame(tick)
    video.addEventListener('ended', handleEnded)

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      video.removeEventListener('ended', handleEnded)
    }
  }, [videoRef])
}
