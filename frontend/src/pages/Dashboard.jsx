import { useLocation, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BarChart2, Activity, FileText, ArrowRight, TrendingUp, AlertTriangle } from 'lucide-react'
import { useLocalHistory } from '../hooks/useLocalHistory'
import ResultsDashboard from '../components/ResultsDashboard'
import RiskBadge from '../components/RiskBadge'
import ConfidenceRing from '../components/ConfidenceRing'
import { format } from 'date-fns'

const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } }

export default function Dashboard() {
  const location = useLocation()
  const { history } = useLocalHistory()

  if (location.state?.result) {
    return <ResultsDashboard result={location.state.result} analysisType={location.state.analysisType} inputs={location.state.inputs} onReset={() => window.history.replaceState({}, '', '/dashboard')} />
  }

  const latest = history[0]
  const highRisk = history.filter(h => ['Severe', 'Urgent'].includes(h.risk_level)).length
  const symptomChecks = history.filter(h => h.analysis_type === 'symptoms').length
  const bloodReports = history.filter(h => h.analysis_type === 'blood_report').length

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="page-header">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
            <BarChart2 size={16} className="text-purple-600 dark:text-purple-400" />
          </div>
          <h1 className="page-title">Dashboard</h1>
        </div>
        <p className="page-subtitle">Your thyroid health overview at a glance.</p>
      </div>

      {history.length === 0 ? (
        <EmptyDashboard />
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">

          {/* Latest result */}
          {latest && (
            <motion.div variants={fadeUp}>
              <p className="section-label">Latest Analysis</p>
              <div className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800/60
                              bg-gradient-to-br from-primary-50 via-white to-white
                              dark:from-primary-950/30 dark:via-slate-900/60 dark:to-slate-900/60">
                <div className="p-6 flex flex-col sm:flex-row items-center gap-6">
                  <ConfidenceRing confidence={latest.confidence} riskLevel={latest.risk_level} size={110} />
                  <div className="flex-1 text-center sm:text-left">
                    <div className="flex items-center gap-2 justify-center sm:justify-start mb-2 flex-wrap">
                      <RiskBadge level={latest.risk_level} size="lg" />
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        {format(new Date(latest.timestamp), 'MMM d, yyyy')}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 capitalize">
                      {latest.condition?.replace(/_/g, ' ')}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      {latest.analysis_type === 'symptoms' ? '📋 Symptom Analysis' : '🔬 Blood Report Analysis'}
                    </p>
                    {latest.result?.explanation && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed line-clamp-2">
                        {latest.result.explanation}
                      </p>
                    )}
                  </div>
                  <Link to="/history" className="btn-secondary text-sm py-2 px-4 shrink-0">
                    Full History <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}

          {/* Stats grid */}
          <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Analyses', value: history.length, icon: TrendingUp, color: 'text-primary-600 dark:text-primary-400 bg-primary-100 dark:bg-primary-900/30' },
              { label: 'High Risk',      value: highRisk,        icon: AlertTriangle, color: 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30' },
              { label: 'Symptom Checks',value: symptomChecks,   icon: Activity,     color: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30' },
              { label: 'Blood Reports',  value: bloodReports,    icon: FileText,     color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label}
                className="rounded-2xl p-5 bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/60"
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                  <Icon size={17} strokeWidth={1.8} />
                </div>
                <p className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{label}</p>
              </div>
            ))}
          </motion.div>

          {/* Recent list */}
          <motion.div variants={fadeUp}>
            <div className="flex items-center justify-between mb-3">
              <p className="section-label mb-0">Recent Analyses</p>
              <Link to="/history" className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                View all →
              </Link>
            </div>
            <div className="space-y-2">
              {history.slice(0, 5).map((entry) => (
                <HistoryRow key={entry.id} entry={entry} />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}

function HistoryRow({ entry }) {
  const isSymptom = entry.analysis_type === 'symptoms'
  return (
    <div className="group flex items-center gap-4 px-4 py-3.5 rounded-xl
                    bg-white dark:bg-slate-900/60
                    border border-slate-200/80 dark:border-slate-800/60
                    hover:border-slate-300 dark:hover:border-slate-700
                    hover:-translate-y-px transition-all duration-200">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
        isSymptom ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-emerald-100 dark:bg-emerald-900/30'
      }`}>
        {isSymptom
          ? <Activity size={16} className="text-blue-600 dark:text-blue-400" strokeWidth={1.8} />
          : <FileText size={16} className="text-emerald-600 dark:text-emerald-400" strokeWidth={1.8} />
        }
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 capitalize">
            {entry.condition?.replace(/_/g, ' ')}
          </span>
          <RiskBadge level={entry.risk_level} size="sm" />
        </div>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
          {format(new Date(entry.timestamp), 'MMM d, yyyy · h:mm a')} · {isSymptom ? 'Symptom Check' : 'Blood Report'}
        </p>
      </div>
      <span className="text-sm font-bold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
        {entry.confidence}%
      </span>
    </div>
  )
}

function EmptyDashboard() {
  return (
    <div className="relative min-h-[520px] rounded-2xl overflow-hidden">

      {/* ── Blueprint ghost skeleton ─────────────────────────────── */}
      <div className="absolute inset-0 p-6 pointer-events-none select-none" aria-hidden>
        {/* Ghost stat cards */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800/40 skeleton-shimmer" />
          ))}
        </div>
        {/* Ghost main card */}
        <div className="h-36 rounded-2xl bg-slate-100 dark:bg-slate-800/40 skeleton-shimmer mb-4" />
        {/* Ghost list rows */}
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-14 rounded-xl bg-slate-100 dark:bg-slate-800/40 skeleton-shimmer mb-2"
            style={{ opacity: 1 - i * 0.18 }} />
        ))}
        {/* Blueprint grid lines */}
        <div className="absolute inset-0 opacity-[0.04] dark:opacity-[0.06]"
          style={{ backgroundImage: 'linear-gradient(#6366f1 1px, transparent 1px), linear-gradient(90deg, #6366f1 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      {/* ── Frosted foreground modal ─────────────────────────────── */}
      <div className="absolute inset-0 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="relative w-full max-w-sm rounded-2xl p-8 text-center
                     bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl
                     border border-slate-200/80 dark:border-slate-700/60
                     shadow-2xl shadow-slate-900/10 dark:shadow-slate-900/60"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700
                          flex items-center justify-center mx-auto mb-5 shadow-lg shadow-primary-500/30">
            <BarChart2 size={26} className="text-white" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 mb-2">
            Your dashboard awaits
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
            Complete your first analysis to unlock risk tracking, confidence scores, and personalized health insights.
          </p>
          <div className="flex flex-col gap-2.5">
            <Link to="/symptoms" className="btn-primary justify-center py-3">
              <Activity size={16} /> Check Symptoms
            </Link>
            <Link to="/blood-report" className="btn-secondary justify-center py-2.5">
              <FileText size={16} /> Upload Blood Report
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
