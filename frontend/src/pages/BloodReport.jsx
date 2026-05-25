import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, X, CheckCircle, Info, File, ImageIcon, Microscope } from 'lucide-react'
import toast from 'react-hot-toast'
import { analyzeBloodReport } from '../api/thyroApi'
import ResultsDashboard from '../components/ResultsDashboard'
import PredictionProgress from '../components/PredictionProgress'
import Disclaimer from '../components/Disclaimer'
import { useLocalHistory } from '../hooks/useLocalHistory'

const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
}

const FILE_TYPE_ICONS = {
  'application/pdf': { icon: FileText, label: 'PDF', color: 'text-red-500 bg-red-50 dark:bg-red-900/20' },
  'image/jpeg':      { icon: ImageIcon, label: 'JPEG', color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
  'image/jpg':       { icon: ImageIcon, label: 'JPG',  color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
  'image/png':       { icon: ImageIcon, label: 'PNG',  color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20' },
  'image/webp':      { icon: ImageIcon, label: 'WebP', color: 'text-teal-500 bg-teal-50 dark:bg-teal-900/20' },
}

const REFERENCE_RANGES = [
  { name: 'TSH',     range: '0.4 – 4.0',  unit: 'mIU/L',  note: 'Primary thyroid screening test',  unitColor: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' },
  { name: 'T3',      range: '80 – 200',   unit: 'ng/dL',   note: 'Active thyroid hormone',           unitColor: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' },
  { name: 'T4',      range: '5.0 – 12.0', unit: 'µg/dL',   note: 'Total thyroxine',                  unitColor: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' },
  { name: 'Free T3', range: '2.3 – 4.2',  unit: 'pg/mL',   note: 'Unbound active hormone',           unitColor: 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300' },
  { name: 'Free T4', range: '0.8 – 1.8',  unit: 'ng/dL',   note: 'Unbound thyroxine',                unitColor: 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300' },
  { name: 'Anti-TPO',range: '< 35',       unit: 'IU/mL',   note: 'Autoimmune marker',                unitColor: 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300' },
  { name: 'Anti-TG', range: '< 115',      unit: 'IU/mL',   note: 'Autoimmune marker',                unitColor: 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300' },
]

export default function BloodReport() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadingStage, setLoadingStage] = useState('analyzing')
  const [result, setResult] = useState(null)
  const [inputs, setInputs] = useState(null)
  const { addEntry } = useLocalHistory()

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected.length > 0) { toast.error('Invalid file type. Please upload a PDF, JPEG, PNG, or WebP.'); return }
    if (accepted.length > 0) setFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop, accept: ACCEPTED_TYPES, maxFiles: 1, maxSize: 10 * 1024 * 1024, noClick: false,
  })

  const handleAnalyze = async () => {
    if (!file) return
    setLoading(true)
    setLoadingStage('analyzing')
    try {
      setTimeout(() => setLoadingStage('ml_prediction'), 1000)
      setTimeout(() => setLoadingStage('ai_explanation'), 2000)
      const data = await analyzeBloodReport(file, 'anonymous')
      setResult(data.result)
      setInputs({ markers: data.result.markers, filename: file.name })
      addEntry({ id: data.entry_id, analysis_type: 'blood_report', timestamp: new Date().toISOString(), risk_level: data.result.risk_level, condition: data.result.condition, confidence: data.result.confidence, result: data.result, inputs: { filename: file.name } })
      toast.success('Blood report analyzed successfully!')
    } catch (err) {
      toast.error(err.message || 'Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (result) return <ResultsDashboard result={result} analysisType="blood_report" inputs={inputs} onReset={() => { setResult(null); setFile(null); setInputs(null) }} />

  const fileTypeInfo = file ? (FILE_TYPE_ICONS[file.type] || { icon: File, label: 'File', color: 'text-slate-500 bg-slate-100' }) : null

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
          <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <Microscope size={16} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <h1 className="page-title">Blood Report Analyzer</h1>
        </div>
        <p className="page-subtitle">Upload your thyroid blood test report. AI extracts and interprets all key biomarkers.</p>
      </div>

      {/* ── Upload zone ───────────────────────────────────────────── */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/60 p-6 mb-5">
        <h2 className="font-semibold text-slate-900 dark:text-slate-100 mb-4">Upload Report</h2>

        <div
          {...getRootProps()}
          className={`relative rounded-xl cursor-pointer transition-all duration-300 overflow-hidden ${
            isDragActive
              ? 'border-2 border-primary-500 bg-primary-50 dark:bg-primary-950/30'
              : file
              ? 'border-2 border-emerald-400 dark:border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20'
              : 'border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-primary-400 dark:hover:border-primary-700 hover:bg-slate-50 dark:hover:bg-slate-800/40'
          }`}
        >
          <input {...getInputProps()} />

          {/* Animated border glow on drag */}
          {isDragActive && (
            <div className="absolute inset-0 rounded-xl border-2 border-primary-400 opacity-60"
              style={{ animation: 'borderGlow 1s ease-in-out infinite' }} />
          )}

          <AnimatePresence mode="wait">
            {file ? (
              <motion.div key="file" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                className="p-6 flex items-center gap-4"
              >
                {/* File type icon */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${fileTypeInfo?.color}`}>
                  {fileTypeInfo && <fileTypeInfo.icon size={22} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{file.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${fileTypeInfo?.color}`}>
                      {fileTypeInfo?.label}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      {(file.size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); setFile(null) }}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 shrink-0"
                >
                  <X size={16} />
                </button>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="p-8 flex flex-col items-center gap-3 text-center"
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                  isDragActive ? 'bg-primary-100 dark:bg-primary-900/40 scale-110' : 'bg-slate-100 dark:bg-slate-800'
                }`}>
                  <Upload size={24} className={isDragActive ? 'text-primary-600' : 'text-slate-400'} />
                </div>
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {isDragActive ? 'Release to upload' : 'Drag & drop your report here'}
                  </p>
                  <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">PDF, JPEG, PNG, WebP · Max 10 MB</p>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <div className="h-px w-12 bg-slate-200 dark:bg-slate-700" />
                  <span className="text-xs text-slate-400 dark:text-slate-500">or</span>
                  <div className="h-px w-12 bg-slate-200 dark:bg-slate-700" />
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); open() }}
                  className="text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 underline underline-offset-2 transition-colors"
                >
                  Browse files
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {file && (
          <motion.button
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            onClick={handleAnalyze} disabled={loading}
            className="btn-primary w-full mt-4 justify-center py-3.5"
          >
            <Microscope size={17} />
            Analyze Blood Report with AI
          </motion.button>
        )}
      </div>

      {/* ── Reference ranges — premium borderless list ────────────── */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/60 p-6 mb-5">
        <div className="flex items-center gap-2 mb-5">
          <Info size={15} className="text-primary-500" />
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">Reference Ranges</h2>
          <span className="ml-auto text-xs text-slate-400 dark:text-slate-500">Standard clinical values</span>
        </div>

        <div className="space-y-0">
          {REFERENCE_RANGES.map((r, i) => (
            <div key={i}
              className="group flex items-center gap-4 px-3 py-3 rounded-xl
                         hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors duration-150"
            >
              <span className="w-16 text-sm font-bold text-slate-900 dark:text-slate-100 shrink-0">{r.name}</span>
              <span className="font-mono text-sm text-slate-700 dark:text-slate-300 tabular-nums w-24 shrink-0">{r.range}</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${r.unitColor}`}>{r.unit}</span>
              <span className="text-xs text-slate-400 dark:text-slate-500 truncate">{r.note}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Tips ─────────────────────────────────────────────────── */}
      <div className="rounded-2xl bg-primary-50 dark:bg-primary-950/30 border border-primary-100 dark:border-primary-900/50 p-5 mb-5">
        <p className="text-xs font-semibold text-primary-700 dark:text-primary-400 uppercase tracking-wide mb-3">Tips for best results</p>
        <ul className="space-y-2">
          {[
            'Ensure the report image is clear, well-lit, and not blurry',
            'Include the full page — all biomarker values must be visible',
            'PDF exports from lab portals give the most accurate extraction',
            'Crop out unrelated pages if uploading a multi-page document',
          ].map((tip, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-primary-700 dark:text-primary-300">
              <span className="mt-1 w-1 h-1 rounded-full bg-primary-400 shrink-0" />
              {tip}
            </li>
          ))}
        </ul>
      </div>

      <Disclaimer />
    </div>
  )
}
