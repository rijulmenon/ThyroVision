import { motion } from 'framer-motion'
import { CheckCircle, AlertCircle, TrendingUp, Download, RotateCcw, Lightbulb, Brain, Cpu } from 'lucide-react'
import RiskBadge from './RiskBadge'
import ConfidenceRing from './ConfidenceRing'
import Disclaimer from './Disclaimer'
import { exportPDF } from '../api/thyroApi'
import toast from 'react-hot-toast'
import { useState } from 'react'

const CONDITION_LABELS = {
  hypothyroidism: 'Hypothyroidism',
  hyperthyroidism: 'Hyperthyroidism',
  autoimmune: 'Autoimmune Thyroid Disease',
  normal: 'Normal Thyroid Function',
  unclear: 'Inconclusive',
}

const PREVENTIVE_TIPS = {
  hypothyroidism: [
    '🥗 Include iodine-rich foods: seaweed, fish, dairy',
    '🏃 Regular moderate exercise helps metabolism',
    '💊 Take prescribed thyroid medication consistently',
    '🔬 Retest TSH every 6–12 months',
    '😴 Prioritize 7–9 hours of quality sleep',
  ],
  hyperthyroidism: [
    '🚫 Limit iodine-rich foods temporarily',
    '🧘 Practice stress-reduction techniques',
    '☕ Reduce caffeine and stimulants',
    '🔬 Monitor heart rate and blood pressure',
    '🩺 Consult endocrinologist promptly',
  ],
  autoimmune: [
    '🌿 Anti-inflammatory diet (Mediterranean)',
    '🚫 Consider gluten-free trial under guidance',
    '💊 Selenium supplementation may help (consult doctor)',
    '🔬 Monitor Anti-TPO and Anti-TG annually',
    '😌 Manage stress — it worsens autoimmune conditions',
  ],
  normal: [
    '✅ Maintain a balanced, iodine-adequate diet',
    '🏃 Stay physically active',
    '🔬 Annual thyroid screening if family history exists',
    '😴 Maintain healthy sleep patterns',
    '🩺 Report new symptoms to your doctor promptly',
  ],
  unclear: [
    '🩺 Consult a doctor for comprehensive thyroid panel',
    '📋 Track symptoms over the next 2–4 weeks',
    '🔬 Request TSH, Free T3, Free T4 blood tests',
    '📝 Keep a symptom diary',
  ],
}

export default function ResultsDashboard({ result, analysisType, inputs, onReset }) {
  const [exporting, setExporting] = useState(false)

  const {
    risk_level,
    confidence,
    condition,
    explanation,
    contributing_factors = [],
    recommendations = [],
    markers = [],
    overall_assessment,
    ml_prediction,
    hybrid_analysis = false,
  } = result

  const tips = PREVENTIVE_TIPS[condition] || PREVENTIVE_TIPS['unclear']

  const handleExport = async () => {
    setExporting(true)
    try {
      const blob = await exportPDF({
        user_id: 'anonymous',
        analysis_type: analysisType,
        patient_name: 'ThyroSense User',
        result,
        inputs: inputs || {},
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `thyrosense-report-${Date.now()}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Report downloaded successfully!')
    } catch (err) {
      toast.error('PDF export failed: ' + err.message)
    } finally {
      setExporting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Analysis Results</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            AI-powered thyroid health assessment
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={onReset} className="btn-secondary text-sm py-2 px-4">
            <RotateCcw size={15} /> New Analysis
          </button>
          <button onClick={handleExport} disabled={exporting} className="btn-primary text-sm py-2 px-4">
            <Download size={15} />
            {exporting ? 'Exporting...' : 'Download PDF'}
          </button>
        </div>
      </div>

      {/* Risk Summary Card */}
      <div className="card bg-gradient-to-br from-primary-50 to-white dark:from-slate-800 dark:to-slate-800 border-primary-100">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <ConfidenceRing confidence={confidence} riskLevel={risk_level} size={130} />
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {hybrid_analysis ? 'Hybrid AI Analysis' : 'AI Analysis'}
              </p>
              {hybrid_analysis && (
                <div className="flex items-center gap-1">
                  <Brain size={14} className="text-primary-600" />
                  <Cpu size={14} className="text-primary-600" />
                </div>
              )}
            </div>
            <RiskBadge level={risk_level} size="lg" />
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-3">
              {CONDITION_LABELS[condition] || condition}
            </h3>
            <p className="text-slate-600 dark:text-slate-300 text-sm mt-2 leading-relaxed">
              {explanation || overall_assessment}
            </p>
          </div>
        </div>
      </div>

      {/* ML Prediction Details (if hybrid analysis) */}
      {ml_prediction && (
        <div className="card bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/20 dark:to-slate-800 border-blue-100 dark:border-blue-800">
          <div className="flex items-center gap-2 mb-4">
            <Cpu size={20} className="text-blue-600" />
            <h3 className="font-bold text-slate-800 dark:text-slate-100">
              Machine Learning Prediction
            </h3>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 bg-white dark:bg-slate-700/50 rounded-lg border border-blue-100 dark:border-blue-800">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">ML Model</p>
              <p className="font-semibold text-slate-800 dark:text-slate-200">{ml_prediction.model_used}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Accuracy: {(ml_prediction.model_accuracy * 100).toFixed(1)}%
              </p>
            </div>
            <div className="p-4 bg-white dark:bg-slate-700/50 rounded-lg border border-blue-100 dark:border-blue-800">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">ML Prediction</p>
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {CONDITION_LABELS[ml_prediction.condition] || ml_prediction.condition}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Confidence: {ml_prediction.confidence.toFixed(1)}%
              </p>
            </div>
          </div>
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-100 dark:border-blue-800">
            <p className="text-xs text-blue-700 dark:text-blue-300 flex items-center gap-2">
              <Brain size={14} />
              <span>
                This analysis combines machine learning predictions with AI-powered natural language explanations
                for comprehensive thyroid health assessment.
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Blood Markers Table */}
      {markers.length > 0 && (
        <div className="card">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-primary-600" />
            Blood Biomarker Results
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-primary-50 dark:bg-slate-700">
                  <th className="text-left px-4 py-3 font-semibold text-slate-700 dark:text-slate-200 rounded-l-lg">Biomarker</th>
                  <th className="text-center px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Value</th>
                  <th className="text-center px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">Reference</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-700 dark:text-slate-200 rounded-r-lg">Explanation</th>
                </tr>
              </thead>
              <tbody>
                {markers.map((m, i) => (
                  <tr key={i} className="border-t border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">{m.name}</td>
                    <td className="px-4 py-3 text-center font-mono text-slate-700 dark:text-slate-300">
                      {m.value != null ? `${m.value} ${m.unit || ''}` : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <StatusPill status={m.status} />
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs">{m.reference_range || '—'}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 text-xs max-w-xs">{m.explanation || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Contributing Factors */}
      {contributing_factors.length > 0 && (
        <div className="card">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <AlertCircle size={18} className="text-orange-500" />
            Why This Prediction?
          </h3>
          <div className="grid sm:grid-cols-2 gap-2">
            {contributing_factors.map((f, i) => (
              <div key={i} className="flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-100 dark:border-orange-800">
                <span className="text-orange-500 mt-0.5 shrink-0">•</span>
                <span className="text-sm text-slate-700 dark:text-slate-300">{f}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="card">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
            <CheckCircle size={18} className="text-green-500" />
            Recommended Next Steps
          </h3>
          <ol className="space-y-2">
            {recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800">
                <span className="w-6 h-6 rounded-full bg-green-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="text-sm text-slate-700 dark:text-slate-300">{r}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Preventive Insights */}
      <div className="card">
        <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
          <Lightbulb size={18} className="text-yellow-500" />
          Preventive Insights & Lifestyle Tips
        </h3>
        <div className="grid sm:grid-cols-2 gap-2">
          {tips.map((tip, i) => (
            <div key={i} className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-100 dark:border-yellow-800">
              <p className="text-sm text-slate-700 dark:text-slate-300">{tip}</p>
            </div>
          ))}
        </div>
      </div>

      <Disclaimer />
    </motion.div>
  )
}

function StatusPill({ status }) {
  const config = {
    normal: 'bg-green-100 text-green-700 border-green-200',
    low: 'bg-blue-100 text-blue-700 border-blue-200',
    high: 'bg-red-100 text-red-700 border-red-200',
    critical: 'bg-purple-100 text-purple-700 border-purple-200',
  }
  const cls = config[status?.toLowerCase()] || 'bg-slate-100 text-slate-600 border-slate-200'
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {status?.toUpperCase() || 'N/A'}
    </span>
  )
}
