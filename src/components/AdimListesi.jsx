import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { SABITLER } from '../data/silahlar.js'
import { ASAMA_RENK, azHareket, kucukHarf, sayiYaz, yuvaAdi } from '../bicim.js'

function adimMetni(tip, adim, parcalar) {
  if (tip === 'takma') {
    return `${parcalar[adim.parca].ad} → ${kucukHarf(yuvaAdi(parcalar[adim.yuva].ad))}`
  }
  return `${parcalar[adim.yuva].ad} söküldü`
}

function Ikon({ tur }) {
  if (tur === 'yanlis') {
    return (
      <svg className="adim-ikon yanlis" viewBox="0 0 16 16" width="16" height="16" aria-label="Yanlış parça">
        <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  }
  if (tur === 'ihlal') {
    return (
      <svg className="adim-ikon ihlal" viewBox="0 0 16 16" width="16" height="16" aria-label="Sıra ihlali">
        <path d="M8 2.2l6.4 11.2H1.6z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M8 6.6v3.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="8" cy="11.8" r="0.9" fill="currentColor" />
      </svg>
    )
  }
  return (
    <svg className="adim-ikon dogru" viewBox="0 0 16 16" width="16" height="16" aria-label="Doğru">
      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function AdimListesi({ silah, tip, adimlar, aktif, onGit, onSecili }) {
  const liste = useRef(null)
  const parcalar = silah.parcalar
  const asamalar = silah.asamalar

  useEffect(() => {
    const kutu = liste.current
    const oge = kutu?.children[aktif]
    if (!oge) return
    kutu.scrollTo({
      top: oge.offsetTop - kutu.clientHeight / 2 + oge.clientHeight / 2,
      behavior: azHareket() ? 'auto' : 'smooth',
    })
  }, [aktif])

  return (
    <div className="adim-kap">
      <ol className="adim-listesi" ref={liste}>
        {adimlar.map((adim, i) => {
          const aktifMi = i === aktif
          const oynandi = i <= aktif
          const durum = adim.yanlis ? 'yanlis' : adim.ihlal ? 'ihlal' : 'dogru'
          const sinif = ['adim', aktifMi ? 'aktif' : '', oynandi ? 'oynandi' : 'bekliyor', durum].join(' ')
          const asama = parcalar[adim.yuva].asama
          return (
            <li key={adim.adim} className={sinif}>
              <button
                type="button"
                className="adim-dugme"
                onClick={() => onGit(i)}
                onMouseEnter={() => onSecili(adim.parca)}
                onMouseLeave={() => onSecili(null)}
                onFocus={() => onSecili(adim.parca)}
                onBlur={() => onSecili(null)}
              >
                <span className="adim-no">{adim.adim}</span>
                <span className="adim-icerik">
                  <span className="adim-satir">
                    <span className="asama-nokta" style={{ background: ASAMA_RENK[asama] }} title={asamalar[asama]} />
                    <span className="adim-metin">{adimMetni(tip, adim, parcalar)}</span>
                    {oynandi && <Ikon tur={durum} />}
                  </span>
                  {(adim.ceza > 0 || adim.aletDegisti || adim.yonDegisti || adim.ihlal) && (
                    <span className="adim-cipler">
                      {adim.ihlal && <span className="cip ihlal">+{SABITLER.SIRA_IHLALI} sn sıra ihlali</span>}
                      {adim.yanlis && <span className="cip yanlis">+{SABITLER.YANLIS_YUVA} sn yanlış yuva</span>}
                      {adim.aletDegisti && <span className="cip">alet değişti</span>}
                      {adim.yonDegisti && <span className="cip">yön değişti</span>}
                    </span>
                  )}
                  <AnimatePresence initial={false}>
                    {aktifMi && (
                      <motion.span
                        className="adim-detay"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
                      >
                        <span className="detay-ic">
                          <span>
                            {asamalar[asama]}, {parcalar[adim.yuva].alet}, {parcalar[adim.yuva].yon}
                          </span>
                          <span>
                            Başlangıç {sayiYaz(adim.baslangic)} sn, süre {sayiYaz(adim.sure)} sn
                            {adim.ceza > 0 ? `, ceza ${sayiYaz(adim.ceza)} sn` : ''}
                          </span>
                        </span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
