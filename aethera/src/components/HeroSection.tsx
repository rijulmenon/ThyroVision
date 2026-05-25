import ScrollIndicator from './ScrollIndicator'

export default function HeroSection() {
  return (
    <section
      className="relative z-10 flex flex-col items-center justify-center text-center px-6 pb-40"
      style={{ paddingTop: 'calc(8rem - 75px)' }}
    >
      {/* ── Eyebrow label ────────────────────────────────────────────── */}
      <p
        className="animate-fade-rise mb-6 text-xs tracking-[0.2em] uppercase"
        style={{ fontFamily: 'Inter, system-ui, sans-serif', color: '#6F6F6F' }}
      >
        Digital Studio · Est. 2024
      </p>

      {/* ── Headline ─────────────────────────────────────────────────── */}
      <h1
        className="animate-fade-rise text-5xl sm:text-7xl md:text-8xl font-normal max-w-5xl"
        style={{
          fontFamily: '"Instrument Serif", Georgia, serif',
          lineHeight: 0.95,
          letterSpacing: '-2.46px',
          color: '#000000',
        }}
      >
        Beyond{' '}
        <em style={{ color: '#6F6F6F', fontStyle: 'italic' }}>silence,</em>
        <br />
        we build{' '}
        <em style={{ color: '#6F6F6F', fontStyle: 'italic' }}>the eternal.</em>
      </h1>

      {/* ── Divider ──────────────────────────────────────────────────── */}
      <div
        className="animate-fade-rise-delay mt-10 mb-0"
        style={{ width: '1px', height: '40px', background: '#D4D4D4' }}
      />

      {/* ── Description ──────────────────────────────────────────────── */}
      <p
        className="animate-fade-rise-delay text-base sm:text-lg max-w-xl mt-8 leading-relaxed"
        style={{ fontFamily: 'Inter, system-ui, sans-serif', color: '#6F6F6F' }}
      >
        Building platforms for brilliant minds, fearless makers, and thoughtful
        souls. Through the noise, we craft digital havens for deep work and pure
        flows.
      </p>

      {/* ── CTA row ──────────────────────────────────────────────────── */}
      <div className="animate-fade-rise-delay-2 mt-12 flex flex-col sm:flex-row items-center gap-4">
        <a
          href="#"
          className="rounded-full px-14 py-5 text-base font-medium
                     bg-black text-white
                     transition-transform duration-200 hover:scale-[1.03] active:scale-100 select-none"
          style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        >
          Begin Journey
        </a>
        <a
          href="#"
          className="text-sm underline underline-offset-4 transition-colors duration-200 hover:text-black"
          style={{ fontFamily: 'Inter, system-ui, sans-serif', color: '#6F6F6F' }}
        >
          See our work →
        </a>
      </div>

      {/* ── Scroll indicator ─────────────────────────────────────────── */}
      <ScrollIndicator />
    </section>
  )
}
