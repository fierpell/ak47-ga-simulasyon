import { motion } from 'motion/react'
import Segment from './Segment.jsx'
import { giris } from './giris.js'

const SEKMELER = [
  { deger: 'takma', etiket: 'Takma' },
  { deger: 'sokme', etiket: 'Sökme' },
]

export default function UstBar({ sekme, onSekme }) {
  return (
    <motion.header className="ust-bar" {...giris(0)}>
      <div className="ust-kimlik">
        <span className="marka" aria-hidden="true">
          47
        </span>
        <div className="ust-baslik">
          <h1>AK-47 montaj laboratuvarı</h1>
          <p>Genetik algoritma ile en kısa takma ve sökme sırası</p>
        </div>
      </div>
      <Segment ad="ust" boyut="buyuk" etiket="Çalışma modu" deger={sekme} secenekler={SEKMELER} onDegis={onSekme} />
    </motion.header>
  )
}
