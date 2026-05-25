import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, ChevronLeft, Activity, User, CheckCircle, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { analyzeSymptoms } from '../api/thyroApi'
import ResultsDashboard from '../components/ResultsDashboard'
import PredictionProgress from '../components/PredictionProgress'
import Disclaimer from '../components/Disclaimer'
import { useLocalHistory } from '../hooks/useLocalHistory'

const SYMPTOMS = [
  { id: 'fatigue',            label: 'Fatigue / Low Energy',       emoji: '😴', description: 'Feeling unusually tired or exhausted' },
  { id: 'weight_gain',        label: 'Unexplained Weight Gain',     emoji: '⚖️', description: 'Gaining weight without dietary changes' },
  { id: 'weight_loss',        label: 'Unexplained Weight Loss',     emoji: '📉', description: 'Losing weight without trying' },
  { id: 'hair_fall',          label: 'Hair Fall / Thinning',        emoji: '💇', description: 'Excessive hair loss or thinning' },
  { id: 'neck_swelling',      label: 'Neck Swelling / Goiter',      emoji: '🔵', description: 'Visible swelling in the neck area' },
  { id: 'anxiety',            label: 'Anxiety / Nervousness',       emoji: '😰', description: 'Feeling anxious, restless, or irritable' },
  { id: 'heart_palpitations', label: 'Heart Palpitations',          emoji: '💓', description: 'Rapid, irregular, or pounding heartbeat' },
  { id: 'sleep_disturbances', label: 'Sleep Disturbances',          emoji: '🌙', description: 'Insomnia or sleeping too much' },
  { id: 'cold_intolerance',   label: 'Cold Intolerance',            emoji: '🥶', description: 'Feeling cold when others are comfortable' },
  { id: 'heat_intolerance',   label: 'Heat Intolerance',            emoji: '🥵', description: 'Feeling excessively hot or sweating' },
  { id: 'dry_skin',           label: 'Dry Skin / Brittle Nails',    emoji: '🧴', description: 'Unusually dry skin or brittle nails' },
  { id: 'constipation',       label: 'Constipation',                emoji: '🚽', description: 'Infrequent or difficult bowel movements' },
  { id: 'brain_fog',          label: 'Brain Fog / Memory Issues',   emoji: '🧠', description: 'Difficulty concentrating or remembering' },
  { id: 'muscle_weakness',    label: 'Muscle Weakness / Cramps',    emoji: '💪', description: 'Weakness, aches, or cramps in muscles' },
]

const SEVERITY = [
  { value: 'mild',     label: 'Mild',     dot: 'bg-amber-400' },
  { value: 'moderate', label: 'Moderate', dot: 'bg-orange-500' },
  { value: 'severe',   label: 'Severe',   dot: 'bg-red-500' },
]

const STEPS = [
  { label: 'Patient Info',      short: 'Info' },
  { label: 'Select Symptoms',   short: 'Symptoms' },
  { label: 'Rate Severity',     short: 'Severity' },
  { label: 'Review & Submit',   short: 'Review' },
]

export default function SymptomChecker() {
  const [step, setStep] = useState(0)
  const [patientInfo, setPatientInfo] = useState({ age: '', gender: '', notes: '' })
  const [selectedSymptoms, setSelectedSymptoms] = useState([])
  const [severities, setSeverities] = useState({})
  const [loading, setLoading] = useState(false)
  const [loadingStage, setLoadingStage] = useState('analyzing')
  const [result, setResult] = useState(null)
  const { addEntry } = useLocalHistory()

  const toggleSymptom = (id) => {
    setSelectedSymptoms((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id])
    if (!severities[id]) setSeverities((prev) => ({ ...prev, [id]: 'mild' }))
  }

  const canProceed = () => {
    if (step === 0) return true
    if (step === 1) return selectedSymptoms.length > 0
    if (step === 2) return selectedSymptoms.every((id) => severities[id])
    return true
  }

  const handleSubmit = async () => {
    setLoading(true)
    setLoadingStage('analyzing')
    try {
      const symptoms = selectedSymptoms.map((id) => ({
        name: SYMPTOMS.find((s) => s.id === id)?.label || id,
        severity: severities[id] || 'mild',
      }))
      setTimeout(() => setLoadingStage('ml_prediction'), 800)
      setTimeout(() => setLoadingStage('ai_explanation'), 1600)
      const data = await analyzeSymptoms({
        user_id: 'anonymous', symptoms,
        age: patientInfo.age ? parseInt(patientInfo.age) : null,
        gender: patientInfo.gender || null,
        additional_notes: patientInfo.notes || null,
      })
      setResult(data.result)
      addEntry({ id: data.entry_id, analysis_type: 'symptoms', timestamp: new Date().toISOString(), risk_level: data.result.risk_level, condition: data.result.condition, confidence: data.result.confidence, result: data.result, inputs: { symptoms } })
      toast.success('Analysis complete!')
    } catch (err) {
      toast.error(err.message || 'Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => { setResult(null); setStep(0); setSelectedSymptoms([]); setSeverities({}); setPatientInfo({ age: '', gender: '', notes: '' }) }

  if (result) return <ResultsDashboard result={result} analysisType="symptoms" inputs={{ symptoms: selectedSymptoms.map((id) => ({ name: SYMPTOMS.find((s) => s.id === id)?.label, severity: severities[id] })) }} onReset={handleReset} />

  return (
    <div className="max-w-2xl mx-auto">
      {loading && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-8 max-w-md w-full mx-4">
            <PredictionProgress stage={loadingStage} />
          </div>
        </div>
      )}

      {/* Page header */}
      <div className="page-header">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <Activity size={16} className="text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="page-title">Symptom Checker</h1>
        </div>
        <p className="page-subtitle">Answer a few questions for an AI-powered thyroid health assessment.</p>
      </div>

      {/* ── Step progress ─────────────────────────────────────────── */}
      <div className="relative flex items-center mb-10">
        {/* Track line */}
        <div className="absolute left-0 right-0 top-4 h-px bg-slate-200 dark:bg-slate-800 -z-0" />
        <div
          className="absolute left-0 top-4 h-px bg-primary-500 transition-all duration-500 -z-0"
          style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
        />

        {STEPS.map((s, i) => {
          const done = i < step
          const active = i === step
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-2 relative z-10">
              <motion.div
                animate={{ scale: active ? 1.15 : 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300 ${
                  done   ? 'bg-primary-600 border-primary-600 text-white shadow-md shadow-primary-500/30' :
                  active ? 'bg-white dark:bg-slate-900 border-primary-500 text-primary-600 dark:text-primary-400 shadow-md shadow-primary-500/20' :
                           'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400'
                }`}
              >
                {done ? <CheckCircle size={14} /> : i + 1}
              </motion.div>
              <span className={`text-xs font-medium hidden sm:block transition-colors duration-200 ${
                active ? 'text-primary-600 dark:text-primary-400' : done ? 'text-slate-600 dark:text-slate-400' : 'text-slate-400 dark:text-slate-600'
              }`}>
                {s.short}
              </span>
            </div>
          )
        })}
      </div>

      {/* ── Step content ──────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >

          {/* Step 0 — Patient Info */}
          {step === 0 && (
            <div className="rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/60 p-6 space-y-5">
              <div className="flex items-center gap-2">
                <User size={16} className="text-primary-500" />
                <h2 className="font-semibold text-slate-900 dark:text-slate-100">Patient Information</h2>
                <span className="ml-auto text-xs text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">Optional</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">Age</label>
                  <input type="number" min="1" max="120" placeholder="e.g. 35"
                    value={patientInfo.age}
                    onChange={(e) => setPatientInfo((p) => ({ ...p, age: e.target.value }))}
                    className="input-field text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">Biological Sex</label>
                  <div className="relative">
                    <select
                      value={patientInfo.gender}
                      onChange={(e) => setPatientInfo((p) => ({ ...p, gender: e.target.value }))}
                      className="input-field text-sm appearance-none pr-10 cursor-pointer"
                    >
                      <option value="">Prefer not to say</option>
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                      <option value="other">Other</option>
                    </select>
                    <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                  Additional Context
                </label>
                <textarea rows={3} placeholder="Medications, family history, recent lab results..."
                  value={patientInfo.notes}
                  onChange={(e) => setPatientInfo((p) => ({ ...p, notes: e.target.value }))}
                  className="input-field text-sm resize-none"
                />
              </div>
            </div>
          )}

          {/* Step 1 — Select Symptoms */}
          {step === 1 && (
            <div className="rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/60 p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-semibold text-slate-900 dark:text-slate-100">Select Your Symptoms</h2>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300">
                  {selectedSymptoms.length} selected
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {SYMPTOMS.map(({ id, label, emoji, description }) => {
                  const selected = selectedSymptoms.includes(id)
                  return (
                    <button key={id} onClick={() => toggleSymptom(id)}
                      className={`group flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all duration-200 ${
                        selected
                          ? 'border-primary-400 dark:border-primary-600 bg-primary-50 dark:bg-primary-950/40 shadow-sm shadow-primary-500/10'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <span className="text-lg shrink-0 mt-0.5">{emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium leading-tight ${selected ? 'text-primary-700 dark:text-primary-300' : 'text-slate-800 dark:text-slate-200'}`}>
                          {label}
                        </p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 leading-snug">{description}</p>
                      </div>
                      <div className={`w-4 h-4 rounded-full border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all duration-200 ${
                        selected ? 'border-primary-500 bg-primary-500' : 'border-slate-300 dark:border-slate-600'
                      }`}>
                        {selected && <CheckCircle size={10} className="text-white" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Step 2 — Rate Severity */}
          {step === 2 && (
            <div className="rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/60 p-6">
              <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-1">Rate Symptom Severity</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">How intense is each symptom on average?</p>
              <div className="space-y-3">
                {selectedSymptoms.map((id) => {
                  const sym = SYMPTOMS.find((s) => s.id === id)
                  return (
                    <div key={id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-base">{sym?.emoji}</span>
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{sym?.label}</span>
                      </div>
                      <div className="flex gap-2">
                        {SEVERITY.map(({ value, label, dot }) => {
                          const active = severities[id] === value
                          return (
                            <button key={value} onClick={() => setSeverities((p) => ({ ...p, [id]: value }))}
                              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-semibold transition-all duration-200 ${
                                active
                                  ? 'border-slate-900 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-500 bg-white dark:bg-slate-900/40'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-white dark:bg-slate-900' : dot}`} />
                              {label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Step 3 — Review */}
          {step === 3 && (
            <div className="rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/60 p-6 space-y-5">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-primary-500" />
                <h2 className="font-semibold text-slate-900 dark:text-slate-100">Review & Submit</h2>
              </div>

              {(patientInfo.age || patientInfo.gender) && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60">
                  <p className="section-label mb-1.5">Patient</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {[patientInfo.age && `Age ${patientInfo.age}`, patientInfo.gender && patientInfo.gender.charAt(0).toUpperCase() + patientInfo.gender.slice(1)].filter(Boolean).join(' · ')}
                  </p>
                </div>
              )}

              <div>
                <p className="section-label">{selectedSymptoms.length} Symptoms Selected</p>
                <div className="space-y-1.5">
                  {selectedSymptoms.map((id) => {
                    const sym = SYMPTOMS.find((s) => s.id === id)
                    const sev = severities[id]
                    const sevDot = SEVERITY.find((s) => s.value === sev)
                    return (
                      <div key={id} className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60">
                        <span className="text-sm text-slate-700 dark:text-slate-300 flex items-center gap-2">
                          <span>{sym?.emoji}</span> {sym?.label}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                          <span className={`w-1.5 h-1.5 rounded-full ${sevDot?.dot}`} />
                          {sev}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <Disclaimer />
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* ── Navigation ────────────────────────────────────────────── */}
      <div className="flex justify-between mt-6 gap-3">
        <button onClick={() => setStep((s) => s - 1)} disabled={step === 0} className="btn-secondary disabled:opacity-30">
          <ChevronLeft size={17} /> Back
        </button>
        {step < STEPS.length - 1 ? (
          <button onClick={() => setStep((s) => s + 1)} disabled={!canProceed()} className="btn-primary">
            Continue <ChevronRight size={17} />
          </button>
        ) : (
          <button onClick={handleSubmit} disabled={loading || selectedSymptoms.length === 0} className="btn-primary">
            <Sparkles size={16} /> Analyze with AI
          </button>
        )}
      </div>
    </div>
  )
}
