import { motion } from 'motion/react'
import { SILAH_LISTESI } from '../data/silahlar.js'
import { sayiYaz } from '../bicim.js'
import Segment from './Segment.jsx'
import { giris } from './giris.js'

const SEKMELER = [
  { deger: 'takma', etiket: 'Takma' },
  { deger: 'sokme', etiket: 'Sökme' },
]

function SilahSecici({ silah, onSilah }) {
  return (
    <div className="silah-secici" role="radiogroup" aria-label="Silah seçimi">
      {SILAH_LISTESI.map((s) => {
        const aktif = s.id === silah.id
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={aktif}
            className={aktif ? 'silah-dugme aktif' : 'silah-dugme'}
            title={`${s.ad} · ${s.sinif} (${s.parcalar.length} parça)`}
            onClick={() => onSilah(s.id)}
          >
            <span className="silah-ad">{s.kisa}</span>
            <span className="silah-adet">{s.parcalar.length}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function UstBar({
  silah,
  onSilah,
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
          <span className="marka">{silah.rozet}</span>
          <span className="minimal-yazi">İNCELEME MODU</span>
          <SilahSecici silah={silah} onSilah={onSilah} />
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
      <div className="ust-sol">
        <div className="ust-kimlik">
          <span className="marka" aria-hidden="true">
            {silah.rozet}
          </span>
          <div className="ust-baslik">
            <h1>{silah.baslik}</h1>
            <p>Genetik algoritma · {silah.parcalar.length} parça</p>
          </div>
        </div>
        <SilahSecici silah={silah} onSilah={onSilah} />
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
