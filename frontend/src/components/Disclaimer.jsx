import { AlertTriangle } from 'lucide-react'

export default function Disclaimer({ className = '' }) {
  return (
    <div className={`flex gap-3 p-4 bg-red-50 border border-red-200 rounded-xl ${className}`}>
      <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={18} />
      <p className="text-sm text-red-700 leading-relaxed">
        <strong>Medical Disclaimer:</strong> ThyroSense is an AI-assisted early screening tool.
        It is <strong>not a replacement</strong> for professional medical advice, diagnosis, or treatment.
        Always consult a qualified healthcare provider for medical concerns.
      </p>
    </div>
  )
}
