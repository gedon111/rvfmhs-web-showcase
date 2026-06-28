import { motion } from 'framer-motion'
import { User } from 'lucide-react'

export default function SectionCard({ section, onClick }) {
  const isClickable = !!onClick

  return (
    <motion.div
      onClick={isClickable ? () => onClick(section) : undefined}
      whileHover={isClickable ? { scale: 1.03, boxShadow: '0 8px 32px rgba(26, 107, 60, 0.18)' } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`group bg-white rounded-2xl shadow-md p-5 min-h-[130px] flex flex-col justify-between border border-primary/5 ${
        isClickable 
          ? 'cursor-pointer hover:border-primary/20 transition-colors duration-200' 
          : 'cursor-default'
      }`}
    >
      <div>
        {/* Header containing Grade & Strand details */}
        <div className="flex items-center justify-between mb-3.5">
          <span className="bg-primary text-white text-xs font-body font-semibold rounded-full px-3 py-1">
            Grade {section.grade}
          </span>
          {section.strand && section.strand !== '—' && (
            <span className="bg-accent/10 text-primary-dk text-[10px] font-display font-bold px-2 py-0.5 rounded border border-accent/20">
              {section.strand}
            </span>
          )}
        </div>

        {/* Section Name */}
        <h3 className={`font-display text-xl text-dark font-bold ${isClickable ? 'group-hover:text-primary transition-colors' : ''}`}>
          {section.name}
        </h3>
      </div>

      {/* Footer containing Adviser details */}
      <div className="mt-4 pt-3 border-t border-surface flex flex-col gap-1.5">
        <div className="flex items-center gap-2 text-muted text-xs font-body">
          <User className="h-3.5 w-3.5 text-primary/70 shrink-0" />
          <span className="truncate">Adviser: <strong className="text-dark font-medium">{section.adviser}</strong></span>
        </div>
      </div>
    </motion.div>
  )
}
