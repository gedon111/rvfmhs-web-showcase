import { motion } from 'framer-motion'

export default function FilterChip({ label, active, onClick }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.1 }}
      onClick={onClick}
      className={`rounded-full border border-primary px-4 py-1.5 text-sm font-body cursor-pointer transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/20 ${
        active
          ? 'bg-primary text-white font-semibold shadow-sm'
          : 'bg-transparent text-primary hover:bg-primary/5'
      }`}
    >
      {label}
    </motion.button>
  )
}
