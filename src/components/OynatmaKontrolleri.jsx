import { motion } from 'motion/react'
import { PARCALAR } from '../data/parcalar.js'
import { adimDurumu, kucukHarf, yonelme } from '../bicim.js'
import Segment from './Segment.jsx'
import IterasyonSecici from './IterasyonSecici.jsx'
import { giris } from './giris.js'

const HIZLAR = [0.5, 1, 2, 4].map((h) => ({ deger: h, etiket: `${String(h).replace('.', ',')}×` }))
const N = PARCALAR.length

function Ikon({ ad }) {
  const yollar = {
    oynat: <path d="M8 5.5v13l11-6.5z" fill="currentColor" />,
    duraklat: (
      <>
        <rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
        <rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" />
      </>
    ),
    onceki: (
      <>
        <rect x="5.5" y="5.5" width="2.4" height="13" rx="1" fill="currentColor" />
        <path d="M18.5 5.8v12.4L9.5 12z" fill="currentColor" />
      </>
    ),
    sonraki: (
      <>
        <rect x="16.1" y="5.5" width="2.4" height="13" rx="1" fill="currentColor" />
        <path d="M5.5 5.8v12.4L14.5 12z" fill="currentColor" />
      </>
    ),
  }
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      {yollar[ad]}
    </svg>
  )
}

function adimMetni(tip, sonucVar, adimNo, adim) {
  if (!sonucVar) return 'Sonuç bekleniyor'
  if (adimNo === 0 || !adim) return tip === 'takma' ? 'Montaj başlamadı' : 'Söküm başlamadı'
  const parca = PARCALAR[adim.yuva]
  if (tip === 'takma') {
    return adim.yanlis ? `${yonelme(parca)} yanlış parça takılıyor` : `${yonelme(parca)} takılıyor`
  }
  return `${kucukHarf(parca.ad)} sökülüyor`
}

export default function OynatmaKontrolleri({
  tip,
  oynatma,
  sonucVar,
  adimlar,
  onAdimGit,
  gecmis,
  iterasyon,
  onIterasyon,
}) {
  const aktif = oynatma.adim - 1
  const adim = adimlar?.[aktif]

  return (
    <motion.div className="dock" {...giris(3)}>
      <div className="dock-surucu">
        <button
          type="button"
          className="yuvarlak kucuk"
          onClick={oynatma.onceki}
          disabled={!sonucVar}
          aria-label="Önceki adım"
          title="Önceki adım"
        >
          <Ikon ad="onceki" />
        </button>
        <motion.button
          type="button"
          className="yuvarlak buyuk"
          onClick={oynatma.oynuyor ? oynatma.duraklat : oynatma.oynat}
          disabled={!sonucVar}
          aria-label={oynatma.oynuyor ? 'Duraklat' : 'Oynat'}
          title={oynatma.oynuyor ? 'Duraklat' : 'Oynat'}
          whileTap={{ scale: 0.92 }}
        >
          <Ikon ad={oynatma.oynuyor ? 'duraklat' : 'oynat'} />
        </motion.button>
        <button
          type="button"
          className="yuvarlak kucuk"
          onClick={oynatma.sonraki}
          disabled={!sonucVar}
          aria-label="Sonraki adım"
          title="Sonraki adım"
        >
          <Ikon ad="sonraki" />
        </button>
      </div>

      <div className="dock-orta">
        <div className="noktalar" role="group" aria-label="Adımlar">
          {Array.from({ length: N }, (_, i) => {
            const a = adimlar?.[i]
            const oynandi = sonucVar && i <= aktif
            const durum = oynandi && a ? adimDurumu(a) : 'bos'
            const sinif = ['nokta', durum, i === aktif && sonucVar ? 'aktif' : ''].join(' ')
            return (
              <button
                key={i}
                type="button"
                className={sinif}
                disabled={!sonucVar}
                aria-label={`Adım ${i + 1}`}
                aria-current={i === aktif && sonucVar ? 'step' : undefined}
                onClick={() => onAdimGit(i)}
              >
                <span />
              </button>
            )
          })}
        </div>
        <div className="dock-alt">
          <p className="adim-bilgi" aria-live="polite">
            <strong>
              Adım {sonucVar ? oynatma.adim : 0}/{N}
            </strong>
            : {adimMetni(tip, sonucVar, oynatma.adim, adim)}
          </p>
          <Segment
            ad="hiz"
            boyut="kucuk"
            etiket="Oynatma hızı"
            deger={oynatma.hiz}
            secenekler={HIZLAR}
            onDegis={oynatma.setHiz}
          />
        </div>
      </div>

      <IterasyonSecici gecmis={gecmis} iterasyon={iterasyon} onIterasyon={onIterasyon} />
    </motion.div>
  )
}
