import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import FitnessGrafigi from './FitnessGrafigi.jsx'
import LogTablosu from './LogTablosu.jsx'
import KiyasTablosu from './KiyasTablosu.jsx'

const SEKMELER = [
  { anahtar: 'grafik', etiket: 'Fitness Grafiği' },
  { anahtar: 'log', etiket: 'İterasyon Logu' },
  { anahtar: 'kiyas', etiket: 'Kıyaslama' },
]

const ATIF_ADRESI =
  'https://sketchfab.com/3d-models/ak-47-kalashnikov-assault-rifle-f73faf9b45114f6983433fba1ebf3c93'

const yukseklikHesapla = () => Math.round(Math.min(310, Math.max(190, window.innerHeight * 0.3)))

function useYukseklik() {
  const [yukseklik, setYukseklik] = useState(yukseklikHesapla)
  useEffect(() => {
    const guncelle = () => setYukseklik(yukseklikHesapla())
    window.addEventListener('resize', guncelle)
    return () => window.removeEventListener('resize', guncelle)
  }, [])
  return yukseklik
}

export default function AltPanel({
  tip,
  kayit,
  iterasyon,
  onIterasyon,
  kiyas,
  onTemizle,
  acik,
  onAcik,
  sekme,
  onSekme,
  calismaNo,
}) {
  const yukseklik = useYukseklik()
  const sonuc = kayit?.sonuc ?? null

  const sekmeSec = (anahtar) => {
    if (acik && sekme === anahtar) {
      onAcik(false)
      return
    }
    onSekme(anahtar)
    onAcik(true)
  }

  return (
    <section className={acik ? 'cekmece acik' : 'cekmece'}>
      <div className="cekmece-bar">
        <button
          type="button"
          className="cekmece-ac"
          aria-expanded={acik}
          aria-label={acik ? 'Analiz panelini kapat' : 'Analiz panelini aç'}
          onClick={() => onAcik(!acik)}
        >
          <motion.svg
            viewBox="0 0 16 16"
            width="14"
            height="14"
            animate={{ rotate: acik ? 180 : 0 }}
            transition={{ duration: 0.22 }}
            aria-hidden="true"
          >
            <path d="M3 10.5l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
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
                {s.anahtar === 'kiyas' && kiyas.length > 0 && <span className="sekme-sayi">{kiyas.length}</span>}
                {secili && <motion.span layoutId="cekmece-cizgi" className="cekmece-cizgi" />}
              </button>
            )
          })}
        </div>
        <div className="alt-kisayollar" aria-hidden="true">
          <span><kbd>Space</kbd> Oynat</span>
          <span><kbd>E</kbd> Patlat</span>
          <span><kbd>H</kbd> İncele</span>
          <span><kbd>R</kbd> Sıfırla</span>
        </div>
        <p className="atif">
          AK-47 · Harri Snellman,{' '}
          <a href={ATIF_ADRESI} target="_blank" rel="noreferrer">
            Sketchfab
          </a>{' '}
          (CC BY 4.0)
        </p>
      </div>
      <AnimatePresence initial={false}>
        {acik && (
          <motion.div
            key="govde"
            className="cekmece-govde"
            initial={{ height: 0, opacity: 0.4 }}
            animate={{ height: yukseklik, opacity: 1 }}
            exit={{ height: 0, opacity: 0.4 }}
            transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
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
    </section>
  )
}
