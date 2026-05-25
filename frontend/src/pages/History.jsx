import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, Activity, FileText, Trash2, ChevronDown, ChevronUp, AlertCircle, History as HistoryIcon } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { useLocalHistory } from '../hooks/useLocalHistory'
import RiskBadge from '../components/RiskBadge'
import ConfidenceRing from '../components/ConfidenceRing'
import { Link } from 'react-router-dom'

export default function History() {
  const { history, removeEntry, clearAll } = useLocalHistory()
  const [expanded, setExpanded] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)

  const handleDelete = (id) => {
    removeEntry(id)
    toast.success('Entry deleted')
    if (expanded === id) setExpanded(null)
  }

  const handleClearAll = () => {
    if (confirmClear) { clearAll(); toast.success('History cleared'); setConfirmClear(false) }
    else { setConfirmClear(true); setTimeout(() => setConfirmClear(false), 3000) }
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Page header */}
      <div className="page-header flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <Clock size={16} className="text-amber-600 dark:text-amber-400" />
            </div>
            <h1 className="page-title">Analysis History</h1>
          </div>
          <p className="page-subtitle">
            {history.length > 0
              ? `${history.length} past ${history.length === 1 ? 'analysis' : 'analyses'} stored locally`
              : 'No analyses yet'}
          </p>
        </div>
        {history.length > 0 && (
          <button
            onClick={handleClearAll}
            className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-200 ${
              confirmClear
                ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'
                : 'text-slate-400 dark:text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
            }`}
          >
            {confirmClear ? '⚠️ Confirm' : 'Clear all'}
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <EmptyHistory />
      ) : (
        <div className="space-y-2">
          {history.map((entry, index) => (
            <HistoryEntry
              key={entry.id} entry={entry} index={index}
              isExpanded={expanded === entry.id}
              onToggle={() => setExpanded(expanded === entry.id ? null : entry.id)}
              onDelete={() => handleDelete(entry.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function HistoryEntry({ entry, index, isExpanded, onToggle, onDelete }) {
  const isSymptom = entry.analysis_type === 'symptoms'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
        isExpanded
          ? 'border-primary-200 dark:border-primary-800/60 bg-white dark:bg-slate-900/80 shadow-md shadow-primary-500/5'
          : 'border-slate-200/80 dark:border-slate-800/60 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      {/* ── Summary row ─────────────────────────────────────────── */}
      <div className="flex items-center gap-4 px-5 py-4">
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
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 capitalize">
              {entry.condition?.replace(/_/g, ' ')}
            </span>
            <RiskBadge level={entry.risk_level} size="sm" />
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            {format(new Date(entry.timestamp), 'MMM d, yyyy · h:mm a')} · {isSymptom ? 'Symptom Check' : 'Blood Report'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden sm:block">
            <ConfidenceRing confidence={entry.confidence} riskLevel={entry.risk_level} size={42} />
          </div>
          <button onClick={onDelete}
            className="p-1.5 rounded-lg text-slate-300 dark:text-slate-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
            aria-label="Delete">
            <Trash2 size={14} />
          </button>
          <button onClick={onToggle}
            className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all duration-200"
            aria-label="Expand">
            {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        </div>
      </div>

      {/* ── Expanded detail ──────────────────────────────────────── */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-4">

              {entry.result?.explanation && (
                <div>
                  <p className="section-label">AI Explanation</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{entry.result.explanation}</p>
                </div>
              )}

              {entry.result?.contributing_factors?.length > 0 && (
                <div>
                  <p className="section-label">Contributing Factors</p>
                  <div className="flex flex-wrap gap-1.5">
                    {entry.result.contributing_factors.map((f, i) => (
                      <span key={i} className="text-xs px-2.5 py-1 rounded-full
                                               bg-orange-50 dark:bg-orange-900/20
                                               text-orange-700 dark:text-orange-300
                                               border border-orange-100 dark:border-orange-800/60">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {isSymptom && entry.inputs?.symptoms?.length > 0 && (
                <div>
                  <p className="section-label">Reported Symptoms</p>
                  <div className="flex flex-wrap gap-1.5">
                    {entry.inputs.symptoms.map((s, i) => (
                      <span key={i} className="text-xs px-2.5 py-1 rounded-full
                                               bg-blue-50 dark:bg-blue-900/20
                                               text-blue-700 dark:text-blue-300
                                               border border-blue-100 dark:border-blue-800/60">
                        {s.name} · {s.severity}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {entry.result?.recommendations?.length > 0 && (
                <div>
                  <p className="section-label">Recommendations</p>
                  <ul className="space-y-1.5">
                    {entry.result.recommendations.slice(0, 3).map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                        <span className="mt-1 w-1 h-1 rounded-full bg-emerald-500 shrink-0" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/50">
                <AlertCircle size={13} className="text-red-400 shrink-0 mt-0.5" />
                <p className="text-xs text-red-600 dark:text-red-400">AI-assisted screening result — not a medical diagnosis.</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function EmptyHistory() {
  return (
    <div className="relative min-h-[480px] rounded-2xl overflow-hidden">

      {/* ── Blueprint ghost skeleton ─────────────────────────────── */}
      <div className="absolute inset-0 p-6 pointer-events-none select-none" aria-hidden>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-16 rounded-2xl bg-slate-100 dark:bg-slate-800/40 skeleton-shimmer mb-2.5"
            style={{ opacity: 1 - i * 0.14 }} />
        ))}
        {/* Timeline dots */}
        <div className="absolute left-10 top-6 bottom-6 w-px bg-slate-200 dark:bg-slate-800" />
        {[...Array(6)].map((_, i) => (
          <div key={i} className="absolute left-[37px] w-2.5 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700"
            style={{ top: `${6 + i * 18}%` }} />
        ))}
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
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500
                          flex items-center justify-center mx-auto mb-5 shadow-lg shadow-amber-500/30">
            <Clock size={26} className="text-white" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 mb-2">
            Your timeline starts here
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
            Every analysis you run is saved here. Track how your thyroid health changes over time with a full audit trail.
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
