import { motion } from 'framer-motion'
import { Brain, Cpu, Sparkles } from 'lucide-react'

export default function PredictionProgress({ stage = 'analyzing' }) {
  const stages = {
    analyzing: {
      icon: Brain,
      title: 'Analyzing Symptoms',
      description: 'Processing your input data...',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    },
    ml_prediction: {
      icon: Cpu,
      title: 'ML Model Prediction',
      description: 'Running machine learning analysis...',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
    },
    ai_explanation: {
      icon: Sparkles,
      title: 'AI Explanation',
      description: 'Generating natural language insights...',
      color: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
    },
  }

  const currentStage = stages[stage] || stages.analyzing
  const Icon = currentStage.icon

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center p-8 space-y-6"
    >
      {/* Animated Icon */}
      <motion.div
        className={`relative ${currentStage.bgColor} rounded-full p-6`}
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 5, -5, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <Icon size={48} className={currentStage.color} />
        
        {/* Pulse rings */}
        <motion.div
          className={`absolute inset-0 rounded-full border-2 ${currentStage.color.replace('text-', 'border-')}`}
          animate={{
            scale: [1, 1.5, 2],
            opacity: [0.6, 0.3, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
        <motion.div
          className={`absolute inset-0 rounded-full border-2 ${currentStage.color.replace('text-', 'border-')}`}
          animate={{
            scale: [1, 1.5, 2],
            opacity: [0.6, 0.3, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeOut',
            delay: 0.5,
          }}
        />
      </motion.div>

      {/* Text */}
      <div className="text-center space-y-2">
        <motion.h3
          className="text-xl font-bold text-slate-800 dark:text-slate-100"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {currentStage.title}
        </motion.h3>
        <p className="text-slate-600 dark:text-slate-400 text-sm">
          {currentStage.description}
        </p>
      </div>

      {/* Progress dots */}
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className={`w-2 h-2 rounded-full ${currentStage.color.replace('text-', 'bg-')}`}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.3, 1, 0.3],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>

      {/* Stage indicator */}
      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className={`flex items-center gap-1 ${stage === 'analyzing' ? 'font-semibold ' + currentStage.color : ''}`}>
          <Brain size={14} />
          <span>Analyze</span>
        </div>
        <div className="w-8 h-px bg-slate-300 dark:bg-slate-600" />
        <div className={`flex items-center gap-1 ${stage === 'ml_prediction' ? 'font-semibold ' + currentStage.color : ''}`}>
          <Cpu size={14} />
          <span>ML</span>
        </div>
        <div className="w-8 h-px bg-slate-300 dark:bg-slate-600" />
        <div className={`flex items-center gap-1 ${stage === 'ai_explanation' ? 'font-semibold ' + currentStage.color : ''}`}>
          <Sparkles size={14} />
          <span>AI</span>
        </div>
      </div>
    </motion.div>
  )
}

// Made with Bob
