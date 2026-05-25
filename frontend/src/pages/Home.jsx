import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Activity, FileText, BarChart2, Clock, ArrowRight, Shield, Zap, Heart, ChevronRight } from 'lucide-react'
import Disclaimer from '../components/Disclaimer'
import VideoBackground from '../components/VideoBackground'
import ScrollIndicator from '../components/ScrollIndicator'

const stats = [
  { label: 'Biomarkers Analyzed', value: '7+',  sub: 'TSH, T3, T4 & more' },
  { label: 'Symptoms Tracked',    value: '14+', sub: 'Severity-weighted' },
  { label: 'Risk Levels',         value: '5',   sub: 'Normal → Urgent' },
  { label: 'AI Accuracy',         value: '97%', sub: 'ML + Llama 3 hybrid' },
]

const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }

export default function Home() {
  return (
    <div>
      {/* ══════════════════════════════════════════════════════════════
          HERO — DO NOT MODIFY
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden -mx-4 sm:-mx-6 lg:-mx-8 -mt-8">
        <VideoBackground />
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-24 pb-32 min-h-[88vh]">
          <div className="thyro-fade-rise inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium tracking-wide uppercase mb-8
                          bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300
                          border border-primary-100 dark:border-primary-800">
            <Zap size={11} />
            AI-Powered Thyroid Health Screening
          </div>
          <h1
            className="thyro-fade-rise-d1 font-normal max-w-5xl text-slate-900 dark:text-white"
            style={{ fontFamily: '"Instrument Serif", Georgia, serif', fontSize: 'clamp(2.6rem, 7vw, 5.5rem)', lineHeight: 0.95, letterSpacing: '-2px' }}
          >
            Detect thyroid issues{' '}
            <em className="not-italic" style={{ color: '#6F6F6F' }}>early,</em>
            <br />
            act with{' '}
            <em style={{ fontStyle: 'italic', color: '#6F6F6F' }}>clarity.</em>
          </h1>
          <div className="thyro-fade-rise-d2 mt-10 w-px h-10 bg-slate-300 dark:bg-slate-600" />
          <p className="thyro-fade-rise-d2 mt-8 text-base sm:text-lg max-w-xl leading-relaxed text-slate-500 dark:text-slate-400">
            ThyroSense uses advanced AI to analyze your symptoms and blood test results — helping you understand your thyroid health before it becomes a serious problem.
          </p>
          <div className="thyro-fade-rise-d3 mt-12 flex flex-col sm:flex-row items-center gap-4">
            <Link to="/symptoms" className="inline-flex items-center gap-2 rounded-full px-12 py-4 text-base font-medium bg-slate-900 dark:bg-white text-white dark:text-slate-900 transition-transform duration-200 hover:scale-[1.03] active:scale-100 shadow-lg">
              <Activity size={17} /> Check My Symptoms
            </Link>
            <Link to="/blood-report" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors duration-200 underline underline-offset-4">
              Upload Blood Report <ArrowRight size={14} />
            </Link>
          </div>
          <div className="thyro-fade-rise-d4"><ScrollIndicator /></div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          BELOW-FOLD — PREMIUM REDESIGN
      ══════════════════════════════════════════════════════════════ */}
      <div className="pt-20 space-y-20">

        {/* ── Stats row ──────────────────────────────────────────── */}
        <motion.div
          variants={stagger} initial="hidden" whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3"
        >
          {stats.map((s) => (
            <motion.div key={s.label} variants={fadeUp}
              className="group relative overflow-hidden rounded-2xl p-5
                         bg-white dark:bg-slate-900/60
                         border border-slate-200/80 dark:border-slate-800/60
                         hover:border-primary-300 dark:hover:border-primary-800
                         hover:-translate-y-0.5 transition-all duration-300"
            >
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300
                              bg-gradient-to-br from-primary-50/60 to-transparent dark:from-primary-950/30" />
              <p className="relative text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">{s.value}</p>
              <p className="relative text-xs font-semibold text-slate-700 dark:text-slate-200 mt-1">{s.label}</p>
              <p className="relative text-xs text-slate-400 dark:text-slate-500 mt-0.5">{s.sub}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Bento feature grid ─────────────────────────────────── */}
        <section>
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="mb-10">
            <p className="section-label">What we offer</p>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Four tools. One platform.
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-lg">
              From symptom patterns to lab values — ThyroSense covers every angle of thyroid health screening.
            </p>
          </motion.div>

          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {/* Featured card 1 — Symptom Checker (large) */}
            <motion.div variants={fadeUp} className="lg:col-span-2 lg:row-span-1">
              <Link to="/symptoms"
                className="group relative flex flex-col h-full min-h-[220px] rounded-2xl p-7 overflow-hidden
                           bg-gradient-to-br from-blue-600 to-primary-700
                           hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-500/20
                           transition-all duration-300"
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500
                                bg-gradient-to-br from-blue-500/30 to-primary-600/20" />
                <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-white/5 group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute -right-2 -bottom-2 w-24 h-24 rounded-full bg-white/5" />

                <div className="relative flex-1">
                  <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center mb-5
                                  group-hover:bg-white/25 group-hover:scale-110 transition-all duration-300">
                    <Activity size={22} className="text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Symptom Checker</h3>
                  <p className="text-blue-100/80 text-sm leading-relaxed max-w-sm">
                    Select and rate 14 thyroid symptoms. Our hybrid ML + Llama 3 AI analyzes patterns and returns a risk-stratified assessment in seconds.
                  </p>
                </div>
                <div className="relative flex items-center gap-1.5 text-white/80 text-sm font-medium mt-6
                                group-hover:text-white group-hover:gap-2.5 transition-all duration-200">
                  Start assessment <ChevronRight size={15} />
                </div>
              </Link>
            </motion.div>

            {/* Featured card 2 — Blood Report */}
            <motion.div variants={fadeUp}>
              <Link to="/blood-report"
                className="group relative flex flex-col h-full min-h-[220px] rounded-2xl p-7 overflow-hidden
                           bg-gradient-to-br from-emerald-600 to-teal-700
                           hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-500/20
                           transition-all duration-300"
              >
                <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/5 group-hover:scale-110 transition-transform duration-500" />
                <div className="relative flex-1">
                  <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center mb-5
                                  group-hover:bg-white/25 group-hover:scale-110 transition-all duration-300">
                    <FileText size={22} className="text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Blood Report Analyzer</h3>
                  <p className="text-emerald-100/80 text-sm leading-relaxed">
                    Upload a PDF or image. AI extracts TSH, T3, T4, Free T3, Free T4, Anti-TPO, Anti-TG and delivers a full interpretation.
                  </p>
                </div>
                <div className="relative flex items-center gap-1.5 text-white/80 text-sm font-medium mt-6
                                group-hover:text-white group-hover:gap-2.5 transition-all duration-200">
                  Upload report <ChevronRight size={15} />
                </div>
              </Link>
            </motion.div>

            {/* Utility card — Dashboard */}
            <motion.div variants={fadeUp}>
              <Link to="/dashboard"
                className="group flex flex-col h-full min-h-[160px] rounded-2xl p-6 overflow-hidden
                           bg-white dark:bg-slate-900/60
                           border border-slate-200/80 dark:border-slate-800/60
                           hover:border-purple-300 dark:hover:border-purple-800
                           hover:-translate-y-0.5 hover:shadow-lg hover:shadow-purple-500/10
                           transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center mb-4
                                group-hover:scale-110 transition-transform duration-300">
                  <BarChart2 size={19} className="text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-1.5">Risk Dashboard</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed flex-1">
                  Confidence rings, risk badges, contributing factors, and personalized recommendations.
                </p>
                <div className="flex items-center gap-1 text-purple-600 dark:text-purple-400 text-xs font-semibold mt-4
                                group-hover:gap-2 transition-all duration-200">
                  View dashboard <ArrowRight size={12} />
                </div>
              </Link>
            </motion.div>

            {/* Utility card — History */}
            <motion.div variants={fadeUp}>
              <Link to="/history"
                className="group flex flex-col h-full min-h-[160px] rounded-2xl p-6 overflow-hidden
                           bg-white dark:bg-slate-900/60
                           border border-slate-200/80 dark:border-slate-800/60
                           hover:border-amber-300 dark:hover:border-amber-800
                           hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-500/10
                           transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mb-4
                                group-hover:scale-110 transition-transform duration-300">
                  <Clock size={19} className="text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-1.5">Analysis History</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed flex-1">
                  Timeline of past analyses. Track how your thyroid health evolves over time.
                </p>
                <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 text-xs font-semibold mt-4
                                group-hover:gap-2 transition-all duration-200">
                  View history <ArrowRight size={12} />
                </div>
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* ── How it works ───────────────────────────────────────── */}
        <section>
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="mb-10">
            <p className="section-label">Process</p>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">How it works</h2>
          </motion.div>

          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}
            className="grid sm:grid-cols-3 gap-4"
          >
            {[
              { n: '01', icon: '📝', title: 'Input Your Data',  desc: 'Enter symptoms with severity ratings or upload your thyroid blood test report.' },
              { n: '02', icon: '🤖', title: 'Hybrid AI Analysis', desc: 'ML models + Llama 3 AI cross-reference your data against clinical thyroid patterns.' },
              { n: '03', icon: '📊', title: 'Actionable Insights', desc: 'Receive a risk stage, confidence score, plain-English explanation, and next steps.' },
            ].map(({ n, icon, title, desc }) => (
              <motion.div key={n} variants={fadeUp}
                className="relative rounded-2xl p-6
                           bg-white dark:bg-slate-900/60
                           border border-slate-200/80 dark:border-slate-800/60"
              >
                <span className="absolute top-5 right-5 text-xs font-bold text-slate-200 dark:text-slate-700 tabular-nums">{n}</span>
                <div className="text-3xl mb-4">{icon}</div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-2">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ── Trust signals ──────────────────────────────────────── */}
        <motion.section variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }}
          className="grid sm:grid-cols-3 gap-4"
        >
          {[
            { icon: Shield, title: 'Privacy First',   desc: 'Your data stays local. No personal health data is stored on our servers.', color: 'text-primary-600 dark:text-primary-400 bg-primary-100 dark:bg-primary-900/30' },
            { icon: Zap,    title: 'Instant Results', desc: 'AI analysis completes in seconds, not days.', color: 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30' },
            { icon: Heart,  title: 'Evidence-Based',  desc: 'Built on established thyroid health guidelines and clinical reference ranges.', color: 'text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-900/30' },
          ].map(({ icon: Icon, title, desc, color }) => (
            <motion.div key={title} variants={fadeUp}
              className="flex gap-4 p-5 rounded-2xl
                         bg-white dark:bg-slate-900/60
                         border border-slate-200/80 dark:border-slate-800/60"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                <Icon size={18} strokeWidth={1.8} />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.section>

        <Disclaimer />
      </div>
    </div>
  )
}
