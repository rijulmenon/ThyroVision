import { motion } from 'framer-motion'

const MESSAGES = [
  'Analyzing your data with AI...',
  'Processing thyroid indicators...',
  'Generating health insights...',
  'Preparing your report...',
]

export default function LoadingOverlay({ message }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center"
      >
        {/* Animated thyroid icon */}
        <div className="relative w-20 h-20 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full border-4 border-primary-200 animate-pulse" />
          <div className="absolute inset-2 rounded-full border-4 border-primary-400 border-t-transparent animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl">🩺</span>
          </div>
        </div>

        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">
          {message || 'Analyzing your report...'}
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Our AI is carefully reviewing your data. This may take a few seconds.
        </p>

        {/* Progress dots */}
        <div className="flex justify-center gap-1.5 mt-5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-primary-500"
              animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}
