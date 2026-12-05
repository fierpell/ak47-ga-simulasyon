import { LayoutGroup, motion } from 'motion/react'

export default function Segment({ ad, deger, secenekler, onDegis, boyut = 'orta', etiket, pasif = false }) {
  return (
    <LayoutGroup id={ad}>
      <div className={`segment segment-${boyut}`} role="radiogroup" aria-label={etiket}>
        {secenekler.map((s) => {
          const aktif = deger === s.deger
          return (
            <button
              key={String(s.deger)}
              type="button"
              role="radio"
              aria-checked={aktif}
              disabled={pasif}
              className={aktif ? 'segment-dugme aktif' : 'segment-dugme'}
              onClick={() => onDegis(s.deger)}
            >
              {aktif && (
                <motion.span
                  layoutId="pill"
                  className="segment-pill"
                  transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                />
              )}
              <span className="segment-metin">{s.etiket}</span>
            </button>
          )
        })}
      </div>
    </LayoutGroup>
  )
}
