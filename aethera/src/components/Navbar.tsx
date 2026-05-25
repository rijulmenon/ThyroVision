import { useState } from 'react'

const NAV_ITEMS = [
  { label: 'Home',     href: '#', active: true  },
  { label: 'Studio',   href: '#', active: false },
  { label: 'About',    href: '#', active: false },
  { label: 'Journal',  href: '#', active: false },
  { label: 'Reach Us', href: '#', active: false },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <nav className="relative z-10 w-full">
      <div className="max-w-7xl mx-auto px-8 py-6 flex items-center justify-between">

        {/* ── Logo ─────────────────────────────────────────────────── */}
        <a href="#" className="shrink-0 select-none" aria-label="Aethera home">
          <span
            className="text-3xl tracking-tight"
            style={{ fontFamily: '"Instrument Serif", Georgia, serif', color: '#000000' }}
          >
            Aethera<sup style={{ fontSize: '0.55em', verticalAlign: 'super', lineHeight: 0 }}>®</sup>
          </span>
        </a>

        {/* ── Desktop menu ─────────────────────────────────────────── */}
        <ul className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map(({ label, href, active }) => (
            <li key={label}>
              <a
                href={href}
                className="text-sm transition-colors duration-200 hover:text-black"
                style={{
                  fontFamily: 'Inter, system-ui, sans-serif',
                  color: active ? '#000000' : '#6F6F6F',
                  fontWeight: active ? 500 : 400,
                }}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        {/* ── Desktop CTA ──────────────────────────────────────────── */}
        <a
          href="#"
          className="hidden md:inline-flex shrink-0 rounded-full px-6 py-2.5 text-sm
                     bg-black text-white font-medium
                     transition-transform duration-200 hover:scale-[1.03] active:scale-100 select-none"
          style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        >
          Begin Journey
        </a>

        {/* ── Mobile hamburger ─────────────────────────────────────── */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-2 -mr-2"
          onClick={() => setOpen(o => !o)}
          aria-label="Toggle menu"
        >
          <span
            className="block w-6 h-px bg-black transition-all duration-300 origin-center"
            style={{ transform: open ? 'translateY(4px) rotate(45deg)' : 'none' }}
          />
          <span
            className="block w-6 h-px bg-black transition-all duration-300"
            style={{ opacity: open ? 0 : 1 }}
          />
          <span
            className="block w-6 h-px bg-black transition-all duration-300 origin-center"
            style={{ transform: open ? 'translateY(-4px) rotate(-45deg)' : 'none' }}
          />
        </button>
      </div>

      {/* ── Mobile drawer ────────────────────────────────────────────── */}
      <div
        className="md:hidden overflow-hidden transition-all duration-300"
        style={{ maxHeight: open ? '320px' : '0' }}
      >
        <ul className="flex flex-col px-8 pb-6 gap-5">
          {NAV_ITEMS.map(({ label, href, active }) => (
            <li key={label}>
              <a
                href={href}
                className="text-sm transition-colors duration-200 hover:text-black"
                style={{
                  fontFamily: 'Inter, system-ui, sans-serif',
                  color: active ? '#000000' : '#6F6F6F',
                  fontWeight: active ? 500 : 400,
                }}
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#"
              className="inline-flex rounded-full px-6 py-2.5 text-sm bg-black text-white font-medium select-none"
              style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
            >
              Begin Journey
            </a>
          </li>
        </ul>
      </div>
    </nav>
  )
}
