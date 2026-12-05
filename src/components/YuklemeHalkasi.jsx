import { AnimatePresence, motion } from 'motion/react'
import { useProgress } from '@react-three/drei'

const YARICAP = 26
const CEVRE = 2 * Math.PI * YARICAP

export default function YuklemeHalkasi() {
  const { progress, active } = useProgress()
  const yuzde = Math.round(progress)

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="yukleme"
          className="yukleme"
          role="status"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">
            <circle cx="32" cy="32" r={YARICAP} className="halka-iz" />
            <circle
              cx="32"
              cy="32"
              r={YARICAP}
              className="halka-ilerleme"
              strokeDasharray={CEVRE}
              strokeDashoffset={CEVRE * (1 - progress / 100)}
              transform="rotate(-90 32 32)"
            />
          </svg>
          <p>Model yükleniyor %{yuzde}</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
