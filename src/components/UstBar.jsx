import { motion } from 'motion/react'
import { sayiYaz } from '../bicim.js'
import Segment from './Segment.jsx'
import { giris } from './giris.js'

const SEKMELER = [
  { deger: 'takma', etiket: 'Takma' },
  { deger: 'sokme', etiket: 'Sökme' },
]

export default function UstBar({
  sekme,
  onSekme,
  ayarAcik,
  onAyarAcik,
  sonucAcik,
  onSonucAcik,
  sonucSure,
  analizAcik,
  onAnalizAcik,
  kiyasSayisi,
  inceleme,
  onInceleme,
}) {
  if (inceleme) {
    return (
      <header className="ust-bar inceleme-bar">
        <div className="ust-kimlik minimal">
          <span className="marka">47</span>
          <span className="minimal-yazi">İNCELEME MODU</span>
        </div>
        <button type="button" className="esc-dugme" onClick={() => onInceleme(false)} title="İnceleme modundan çık (Esc)">
          <span className="esc-tus">ESC</span>
          <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M4.5 4.5l9 9M13.5 4.5l-9 9" strokeLinecap="round" />
          </svg>
        </button>
      </header>
    )
  }

  return (
    <motion.header className="ust-bar" {...giris(0)}>
      <div className="ust-kimlik">
        <span className="marka" aria-hidden="true">
          47
        </span>
        <div className="ust-baslik">
          <h1>AK-47 Cephanelik</h1>
          <p>Genetik algoritma · 21 parça</p>
        </div>
      </div>

      <div className="ust-orta">
        <Segment ad="ust" boyut="buyuk" etiket="Çalışma modu" deger={sekme} secenekler={SEKMELER} onDegis={onSekme} />
      </div>

      <div className="ust-araclar">
        <button
          type="button"
          className={ayarAcik ? 'ust-cip aktif' : 'ust-cip'}
          aria-pressed={ayarAcik}
          onClick={() => onAyarAcik(!ayarAcik)}
        >
          <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M2 4h12M2 8h12M2 12h12" strokeLinecap="round" />
            <circle cx="5.5" cy="4" r="1.4" fill="currentColor" />
            <circle cx="10.5" cy="8" r="1.4" fill="currentColor" />
            <circle cx="6.5" cy="12" r="1.4" fill="currentColor" />
          </svg>
          <span>Ayarlar</span>
        </button>

        <button
          type="button"
          className={sonucAcik ? 'ust-cip aktif' : 'ust-cip'}
          aria-pressed={sonucAcik}
          onClick={() => onSonucAcik(!sonucAcik)}
        >
          <span>Sonuç</span>
          {sonucSure !== null && sonucSure !== undefined && (
            <strong className="ust-rozet">{sayiYaz(sonucSure, 0)} sn</strong>
          )}
        </button>

        <button
          type="button"
          className={analizAcik ? 'ust-cip aktif' : 'ust-cip'}
          aria-pressed={analizAcik}
          onClick={() => onAnalizAcik(!analizAcik)}
        >
          <span>Analiz</span>
          {kiyasSayisi > 0 && <strong className="ust-rozet">{kiyasSayisi}</strong>}
        </button>

        <button
          type="button"
          className="ust-cip incele"
          title="Tam ekran silah inceleme modu (H)"
          onClick={() => onInceleme(true)}
        >
          <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M2.5 5.5V2.5h3M13.5 5.5V2.5h-3M2.5 10.5v3h3M13.5 10.5v3h-3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>İncele</span>
        </button>
      </div>
    </motion.header>
  )
}
