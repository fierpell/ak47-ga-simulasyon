import { AnimatePresence, motion } from 'motion/react'

export default function NesilGostergesi({ onizleme }) {
  return (
    <AnimatePresence>
      {onizleme && (
        <motion.div
          key="nesil"
          className="nesil cam"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          role="status"
        >
          <span className="nesil-metin">
            Nesil <strong>{onizleme.nesil}</strong> / {onizleme.son}
          </span>
          <span className="nesil-cubuk">
            <span style={{ width: `${onizleme.son ? (onizleme.nesil / onizleme.son) * 100 : 0}%` }} />
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
