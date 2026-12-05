import { PARCALAR } from '../data/parcalar.js'
import { KAPLAMALAR } from '../sahne/temalar.js'
import { sayiYaz } from '../bicim.js'

export default function VitrinBaslik({
  tip,
  kaplama,
  degerlendirme,
  inceleme,
  solPay,
  sagPay,
  soluk,
  patlatma,
}) {
  const k = KAPLAMALAR[kaplama] ?? KAPLAMALAR.orijinal
  const n = PARCALAR.length
  const yanlis = degerlendirme && tip === 'takma' ? n - degerlendirme.dogruParca : 0
  const durumSinif = !degerlendirme
    ? ''
    : yanlis > 0
      ? 'kotu'
      : degerlendirme.ihlal > 0
        ? 'ihlal'
        : 'iyi'

  const merkezStil = {
    left: `${solPay}px`,
    right: `${sagPay}px`,
  }

  return (
    <div className={`vitrin-katman${soluk ? ' soluk' : ''}${inceleme ? ' tam' : ''}`} style={merkezStil} aria-hidden="true">
      <div className="vitrin-ust">
        <div className="vitrin-nisan">
          <span className="nisan-hat" />
          <svg viewBox="0 0 24 24" width="16" height="16" className="nisan-elmas">
            <path d="M12 2L22 12L12 22L2 12Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="12" cy="12" r="1.8" fill="currentColor" />
          </svg>
          <span className="nisan-hat" />
        </div>
        <h2 className="vitrin-ad">AK-47</h2>
        <div className="vitrin-meta">
          <span className="vitrin-etiket aktif">{tip === 'takma' ? 'TAKMA MODU' : 'SÖKME MODU'}</span>
          <span className="vitrin-ayrac" />
          <span className="vitrin-etiket">{patlatma > 0.04 ? `PATLATILMIŞ %${Math.round(patlatma * 100)}` : '21 PARÇA · 4 AŞAMA'}</span>
          {degerlendirme && (
            <>
              <span className="vitrin-ayrac" />
              <span className={`vitrin-etiket durum ${durumSinif}`}>
                {sayiYaz(degerlendirme.fitness)} SN
                {tip === 'takma' ? ` · ${degerlendirme.dogruParca}/${n}` : degerlendirme.ihlal > 0 ? ` · ${degerlendirme.ihlal} İHLAL` : ' · HATASIZ'}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="vitrin-alt">
        <div className="vitrin-kaplama-ad">{k.ad.toLocaleUpperCase('tr')}</div>
        <div className="vitrin-cizgi">
          <span />
          <i />
          <span />
        </div>
        <div className="vitrin-ipucu">
          {degerlendirme
            ? '360° döndürmek için sürükle · Parça detayı için tıkla'
            : 'Kalashnikov 7,62×39mm · İncelemek için sürükle veya algoritmayı çalıştır'}
        </div>
      </div>
    </div>
  )
}
