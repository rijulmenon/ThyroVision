import VideoBackground from './components/VideoBackground'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'

export default function App() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-white">
      {/* Layer 0 — looping video + gradient overlay */}
      <VideoBackground />

      {/* Layer 1 — navigation */}
      <Navbar />

      {/* Layer 1 — hero content */}
      <HeroSection />
    </div>
  )
}
