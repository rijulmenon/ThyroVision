import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'

const RISK_COLORS = {
  Normal: '#16a34a',
  Mild: '#ca8a04',
  Moderate: '#ea580c',
  Severe: '#dc2626',
  Urgent: '#7c3aed',
}

export default function ConfidenceRing({ confidence, riskLevel, size = 120 }) {
  const color = RISK_COLORS[riskLevel] || '#2563eb'
  return (
    <div style={{ width: size, height: size }}>
      <CircularProgressbar
        value={confidence}
        text={`${confidence}%`}
        styles={buildStyles({
          textSize: '20px',
          pathColor: color,
          textColor: color,
          trailColor: '#e2e8f0',
          pathTransitionDuration: 0.8,
        })}
      />
    </div>
  )
}
