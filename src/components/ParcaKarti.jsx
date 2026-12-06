import { AnimatePresence, motion } from 'motion/react'
import { SABITLER } from '../data/silahlar.js'
import { ASAMA_RENK, kucukHarf, sayiYaz, yuvaAdi } from '../bicim.js'

const YON_ACIKLAMA = {
  ön: 'Ön (+X)',
  arka: 'Arka (−X)',
  üst: 'Üst (+Y)',
  alt: 'Alt (−Y)',
  yan: 'Yan (+Z)',
}

const ALET_ADI = {
  el: 'El',
  pres: 'Pres',
  zımba: 'Zımba',
  tornavida: 'Tornavida',
  anahtar: 'Anahtar',
}

export default function ParcaKarti({
  silah,
  parcaIndeks,
  tip,
  adimlar,
  onKapat,
  onYakinlas,
  onAdimaGit,
  sagPay,
}) {
  const parcalar = silah.parcalar
  const asamalar = silah.asamalar
  const parca = parcaIndeks !== null && parcaIndeks !== undefined ? parcalar[parcaIndeks] : null

  const onKosullar = parca
    ? parca.onKosul.map((id) => parcalar.find((p) => p.id === id)?.ad).filter(Boolean)
    : []
  const bagimlilar = parca
    ? parcalar.filter((p) => p.onKosul.includes(parca.id)).map((p) => p.ad)
    : []

  const adimIndeks = parca && adimlar ? adimlar.findIndex((a) => a.parca === parcaIndeks) : -1
  const adim = adimIndeks >= 0 ? adimlar[adimIndeks] : null

  return (
    <AnimatePresence>
      {parca && (
        <motion.aside
          key={parca.id}
          className="parca-karti cam"
          style={{ right: `${sagPay + 18}px` }}
          initial={{ opacity: 0, x: 14, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 10, scale: 0.98 }}
          transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
          aria-label="Parça inceleme kartı"
        >
          <div className="pk-ust">
            <div className="pk-kimlik">
              <span className="pk-no">#{String(parca.no).padStart(2, '0')}</span>
              <div>
                <h3>{parca.ad}</h3>
                <p className="pk-asama">
                  <span className="asama-nokta" style={{ background: ASAMA_RENK[parca.asama] }} />
                  Aşama {parca.asama} · {asamalar[parca.asama]}
                </p>
              </div>
            </div>
            <button type="button" className="panel-kapat" aria-label="Kartı kapat" onClick={onKapat}>
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="pk-izgara">
            <div>
              <span>Takma</span>
              <strong>{sayiYaz(parca.takmaSuresi)} sn</strong>
            </div>
            <div>
              <span>Sökme</span>
              <strong>{sayiYaz(parca.sokmeSuresi)} sn</strong>
            </div>
            <div>
              <span>Alet</span>
              <strong>{ALET_ADI[parca.alet] ?? parca.alet}</strong>
            </div>
            <div>
              <span>Eksen</span>
              <strong>{YON_ACIKLAMA[parca.yon] ?? parca.yon}</strong>
            </div>
          </div>

          <div className="pk-baglar">
            <div>
              <span>Ön koşul</span>
              <p>{onKosullar.length ? onKosullar.join(', ') : 'Yok (başlangıç parçası)'}</p>
            </div>
            <div>
              <span>Bağlı parçalar</span>
              <p>{bagimlilar.length ? bagimlilar.join(', ') : 'Yok (dış parça)'}</p>
            </div>
          </div>

          {adim && (
            <div className={`pk-ga ${adim.yanlis ? 'yanlis' : adim.ihlal ? 'ihlal' : 'dogru'}`}>
              <div className="pk-ga-ust">
                <strong>Adım #{adim.adim}</strong>
                <span>
                  {adim.yanlis
                    ? `+${SABITLER.YANLIS_YUVA} sn yanlış yuva`
                    : adim.ihlal
                      ? `+${SABITLER.SIRA_IHLALI} sn sıra ihlali`
                      : 'Doğru yerleşim'}
                </span>
              </div>
              <p>
                {tip === 'takma'
                  ? `Atanan: ${kucukHarf(yuvaAdi(parcalar[adim.yuva].ad))}`
                  : `Söküm başlangıcı: ${sayiYaz(adim.baslangic)} sn`}
              </p>
            </div>
          )}

          <div className="pk-alt">
            <button type="button" className="pk-dugme vurgu" onClick={onYakinlas}>
              Yakınlaş
            </button>
            {adim && (
              <button type="button" className="pk-dugme" onClick={() => onAdimaGit(adimIndeks)}>
                Adıma git
              </button>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
