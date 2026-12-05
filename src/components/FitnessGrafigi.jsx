import { useEffect, useRef, useState } from 'react'
import { sayiYaz } from '../bicim.js'

const KENAR = { sol: 54, sag: 18, ust: 14, alt: 26 }

function useOlcu(ref) {
  const [olcu, setOlcu] = useState({ w: 600, h: 180 })
  useEffect(() => {
    const gozlemci = new ResizeObserver(([kayit]) => {
      const { width, height } = kayit.contentRect
      setOlcu({ w: Math.max(200, width), h: Math.max(100, height) })
    })
    gozlemci.observe(ref.current)
    return () => gozlemci.disconnect()
  }, [ref])
  return olcu
}

const cizgiYolu = (gecmis, anahtar, x, y) =>
  gecmis.map((k, i) => `${i === 0 ? 'M' : 'L'}${x(k.iterasyon).toFixed(1)},${y(k[anahtar]).toFixed(1)}`).join(' ')

export default function FitnessGrafigi({ gecmis, secili, onSec, anahtar }) {
  const kap = useRef(null)
  const { w, h } = useOlcu(kap)
  const [fare, setFare] = useState(null)

  if (!gecmis) {
    return (
      <div className="grafik" ref={kap}>
        <div className="alt-bos">Grafik için önce algoritmayı çalıştır.</div>
      </div>
    )
  }

  const son = gecmis.length - 1
  const enKucuk = Math.min(...gecmis.map((k) => k.enIyi))
  const enBuyuk = Math.max(...gecmis.map((k) => k.ortalama))
  const pay = (enBuyuk - enKucuk || 1) * 0.08
  const alt = enKucuk - pay
  const ust = enBuyuk + pay
  const icW = w - KENAR.sol - KENAR.sag
  const icH = h - KENAR.ust - KENAR.alt
  const x = (i) => KENAR.sol + (son === 0 ? 0 : (i / son) * icW)
  const y = (v) => KENAR.ust + (1 - (v - alt) / (ust - alt)) * icH

  const yEtiket = Array.from({ length: 5 }, (_, i) => alt + ((ust - alt) * i) / 4)
  const xEtiket = Array.from({ length: 6 }, (_, i) => Math.round((son * i) / 5))

  const enIyiYol = cizgiYolu(gecmis, 'enIyi', x, y)
  const alanYolu = `${enIyiYol} L${x(son).toFixed(1)},${(KENAR.ust + icH).toFixed(1)} L${x(0).toFixed(1)},${(KENAR.ust + icH).toFixed(1)} Z`

  const iterasyonBul = (olay) => {
    const kutu = olay.currentTarget.getBoundingClientRect()
    const oran = (olay.clientX - kutu.left - KENAR.sol) / icW
    return Math.min(son, Math.max(0, Math.round(oran * son)))
  }

  const fareKaydi = fare === null ? null : gecmis[fare]
  const solda = fare !== null && x(fare) > w / 2

  return (
    <div className="grafik" ref={kap}>
      <svg
        width={w}
        height={h}
        role="img"
        aria-label="Fitness grafiği"
        onClick={(o) => onSec(iterasyonBul(o))}
        onMouseMove={(o) => setFare(iterasyonBul(o))}
        onMouseLeave={() => setFare(null)}
      >
        <defs>
          <linearGradient id="alan-dolgu" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: 'var(--vurgu)', stopOpacity: 0.36 }} />
            <stop offset="100%" style={{ stopColor: 'var(--vurgu)', stopOpacity: 0 }} />
          </linearGradient>
        </defs>
        {yEtiket.map((v) => (
          <g key={v}>
            <line className="izgara" x1={KENAR.sol} x2={w - KENAR.sag} y1={y(v)} y2={y(v)} />
            <text className="eksen" x={KENAR.sol - 8} y={y(v) + 4} textAnchor="end">
              {sayiYaz(v, 0)}
            </text>
          </g>
        ))}
        {xEtiket.map((i) => (
          <text key={i} className="eksen" x={x(i)} y={h - 8} textAnchor="middle">
            {i}
          </text>
        ))}
        <g key={anahtar}>
          <path className="alan-dolgu" d={alanYolu} fill="url(#alan-dolgu)" />
          <path className="cizgi-ortalama" d={cizgiYolu(gecmis, 'ortalama', x, y)} pathLength="1" />
          <path className="cizgi-en-iyi" d={enIyiYol} pathLength="1" />
        </g>
        {fare !== null && (
          <line className="fare-cizgi" x1={x(fare)} x2={x(fare)} y1={KENAR.ust} y2={KENAR.ust + icH} />
        )}
        <line className="secili-cizgi" x1={x(secili)} x2={x(secili)} y1={KENAR.ust} y2={KENAR.ust + icH} />
        <circle className="secili-nokta" cx={x(secili)} cy={y(gecmis[secili].enIyi)} r={5} />
      </svg>
      {fareKaydi && (
        <div
          className="grafik-kutu"
          style={{
            left: solda ? undefined : x(fare) + 12,
            right: solda ? w - x(fare) + 12 : undefined,
            top: KENAR.ust + 4,
          }}
        >
          <strong>İterasyon {fare}</strong>
          <span className="en-iyi">En iyi {sayiYaz(fareKaydi.enIyi)} sn</span>
          <span className="ortalama">Ortalama {sayiYaz(fareKaydi.ortalama)} sn</span>
        </div>
      )}
      <div className="aciklama">
        <span className="en-iyi">En iyi</span>
        <span className="ortalama">Ortalama</span>
        <span>x: iterasyon, y: süre (sn)</span>
      </div>
    </div>
  )
}
