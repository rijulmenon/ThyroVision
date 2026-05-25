import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { Activity, FileText, BarChart2, Clock, Home, Menu, X, Moon, Sun } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDarkMode } from '../hooks/useDarkMode'

const navItems = [
  { to: '/',            label: 'Home',          icon: Home,     exact: true },
  { to: '/symptoms',    label: 'Symptom Check', icon: Activity },
  { to: '/blood-report',label: 'Blood Report',  icon: FileText },
  { to: '/dashboard',   label: 'Dashboard',     icon: BarChart2 },
  { to: '/history',     label: 'History',       icon: Clock },
]

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { dark, toggle } = useDarkMode()

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="min-h-screen transition-colors duration-300" style={{ background: dark ? '#080d14' : '#f8fafc' }}>

        {/* ── Nav ──────────────────────────────────────────────────── */}
        <header className="sticky top-0 z-50 border-b border-slate-200/60 dark:border-slate-800/60
                           bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">

              {/* Logo */}
              <NavLink to="/" className="flex items-center gap-3 group">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-600 to-primary-800
                                flex items-center justify-center shadow-md
                                group-hover:shadow-primary-500/30 transition-shadow duration-300">
                  <span className="text-white text-sm font-bold tracking-tight">T</span>
                </div>
                <div className="leading-none">
                  <span className="text-base font-bold text-slate-900 dark:text-slate-50 tracking-tight">ThyroSense</span>
                  <span className="hidden sm:block text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">AI Thyroid Screening</span>
                </div>
              </NavLink>

              {/* Desktop nav */}
              <nav className="hidden md:flex items-center gap-0.5">
                {navItems.map(({ to, label, icon: Icon, exact }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={exact}
                    className={({ isActive }) =>
                      `flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                      }`
                    }
                  >
                    <Icon size={15} strokeWidth={1.8} />
                    {label}
                  </NavLink>
                ))}
              </nav>

              {/* Controls */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={toggle}
                  className="p-2 rounded-lg text-slate-400 dark:text-slate-500
                             hover:text-slate-700 dark:hover:text-slate-200
                             hover:bg-slate-100 dark:hover:bg-slate-800
                             transition-all duration-200"
                  aria-label="Toggle dark mode"
                >
                  {dark ? <Sun size={17} strokeWidth={1.8} /> : <Moon size={17} strokeWidth={1.8} />}
                </button>
                <button
                  className="md:hidden p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  onClick={() => setMobileOpen(!mobileOpen)}
                  aria-label="Toggle menu"
                >
                  {mobileOpen ? <X size={19} /> : <Menu size={19} />}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile nav */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden border-t border-slate-200/60 dark:border-slate-800/60
                           bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl"
              >
                <nav className="px-4 py-3 flex flex-col gap-0.5">
                  {navItems.map(({ to, label, icon: Icon, exact }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={exact}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`
                      }
                    >
                      <Icon size={16} strokeWidth={1.8} />
                      {label}
                    </NavLink>
                  ))}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* ── Page content ─────────────────────────────────────────── */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Outlet />
        </main>

        {/* ── Footer ───────────────────────────────────────────────── */}
        <footer className="mt-20 border-t border-slate-200/60 dark:border-slate-800/60
                           bg-white/60 dark:bg-slate-950/60 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
              <p className="text-xs text-slate-400 dark:text-slate-500">
                © 2025 ThyroSense · AI-assisted screening tool
              </p>
              <p className="text-xs text-red-400/80 font-medium text-center">
                ⚠️ Not a substitute for professional medical advice or diagnosis
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
