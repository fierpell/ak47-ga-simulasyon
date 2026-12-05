import { AnimatePresence, motion } from 'motion/react'

function Simge({ tur }) {
  if (tur === 'iyi') {
    return (
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
        <circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M6 10.4l2.8 2.8L14.2 7.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  if (tur === 'ihlal') {
    return (
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
        <path d="M10 2.5l8 14H2z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M10 8v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="10" cy="14.3" r="1" fill="currentColor" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M7 7l6 6M13 7l-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export default function Bildirim({ bildirim }) {
  return (
    <div className="bildirim-alani" role="status" aria-live="polite">
      <AnimatePresence>
        {bildirim && (
          <motion.div
            key={bildirim.id}
            className={`bildirim ${bildirim.tur}`}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <Simge tur={bildirim.tur} />
            <p>{bildirim.metin}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
