import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import FitnessGrafigi from './FitnessGrafigi.jsx'
import LogTablosu from './LogTablosu.jsx'
import KiyasTablosu from './KiyasTablosu.jsx'
import { giris } from './giris.js'

const SEKMELER = [
  { anahtar: 'grafik', etiket: 'Grafik' },
  { anahtar: 'log', etiket: 'Log' },
  { anahtar: 'kiyas', etiket: 'Kıyas' },
]

const ATIF_ADRESI =
  'https://sketchfab.com/3d-models/ak-47-kalashnikov-assault-rifle-f73faf9b45114f6983433fba1ebf3c93'

const yukseklikHesapla = () => Math.round(Math.min(300, Math.max(180, window.innerHeight * 0.26)))

function useYukseklik() {
  const [yukseklik, setYukseklik] = useState(yukseklikHesapla)
  useEffect(() => {
    const guncelle = () => setYukseklik(yukseklikHesapla())
    window.addEventListener('resize', guncelle)
    return () => window.removeEventListener('resize', guncelle)
  }, [])
  return yukseklik
}

export default function AltPanel({ tip, kayit, iterasyon, onIterasyon, kiyas, onTemizle, acik, onAcik, calismaNo }) {
  const [sekme, setSekme] = useState('grafik')
  const yukseklik = useYukseklik()
  const sonuc = kayit?.sonuc ?? null

  const sekmeSec = (anahtar) => {
    setSekme(anahtar)
    onAcik(true)
  }

  return (
    <motion.section className="cekmece" {...giris(4)}>
      <div className="cekmece-bar">
        <button
          type="button"
          className="cekmece-ac"
          aria-expanded={acik}
          aria-label={acik ? 'Çekmeceyi kapat' : 'Çekmeceyi aç'}
          onClick={() => onAcik(!acik)}
        >
          <motion.svg
            viewBox="0 0 16 16"
            width="16"
            height="16"
            animate={{ rotate: acik ? 180 : 0 }}
            transition={{ duration: 0.25 }}
            aria-hidden="true"
          >
            <path d="M3 10.5l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </motion.svg>
        </button>
        <div className="cekmece-sekmeler" role="tablist">
          {SEKMELER.map((s) => {
            const secili = acik && sekme === s.anahtar
            return (
              <button
                key={s.anahtar}
                type="button"
                role="tab"
                aria-selected={secili}
                className={secili ? 'cekmece-sekme aktif' : 'cekmece-sekme'}
                onClick={() => sekmeSec(s.anahtar)}
              >
                {s.etiket}
                {secili && <motion.span layoutId="cekmece-cizgi" className="cekmece-cizgi" />}
              </button>
            )
          })}
        </div>
        <p className="atif">
          Model: AK-47 Kalashnikov Assault Rifle, Harri Snellman (rivetech),{' '}
          <a href={ATIF_ADRESI} target="_blank" rel="noreferrer">
            Sketchfab
          </a>
          , CC BY 4.0
        </p>
      </div>
      <AnimatePresence initial={false}>
        {acik && (
          <motion.div
            key="govde"
            className="cekmece-govde"
            initial={{ height: 0 }}
            animate={{ height: yukseklik }}
            exit={{ height: 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="cekmece-icerik" style={{ height: yukseklik }} key={sekme}>
              {sekme === 'grafik' && (
                <FitnessGrafigi
                  gecmis={sonuc?.gecmis}
                  secili={iterasyon}
                  onSec={onIterasyon}
                  anahtar={`${tip}-${calismaNo}`}
                />
              )}
              {sekme === 'log' && (
                <LogTablosu sonuc={sonuc} problem={kayit?.problem} secili={iterasyon} onSec={onIterasyon} />
              )}
              {sekme === 'kiyas' && <KiyasTablosu satirlar={kiyas} tip={tip} onTemizle={onTemizle} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
