import { sayiYaz } from '../bicim.js'

export default function IterasyonSecici({ gecmis, iterasyon, onIterasyon }) {
  const var0 = !!gecmis
  const son = var0 ? gecmis.length - 1 : 0
  const oran = son === 0 ? 0 : iterasyon / son

  let yol = ''
  let alan = ''
  let noktaY = 50
  if (var0 && son > 0) {
    const degerler = gecmis.map((k) => k.enIyi)
    const en = Math.min(...degerler)
    const bu = Math.max(...degerler)
    const aralik = bu - en || 1
    const y = (v) => 8 + (1 - (v - en) / aralik) * 84
    const noktalar = gecmis.map((k, i) => `${((i / son) * 100).toFixed(2)},${y(k.enIyi).toFixed(2)}`)
    yol = `M${noktalar.join(' L')}`
    alan = `${yol} L100,100 L0,100 Z`
    noktaY = y(gecmis[iterasyon].enIyi)
  }

  const konum = `calc(8px + (100% - 16px) * ${oran})`

  return (
    <div className={var0 ? 'iterasyon-secici' : 'iterasyon-secici pasif'}>
      <span className="iterasyon-etiket">İterasyon</span>
      <div className="iterasyon-alan">
        <svg className="spark" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {var0 && son > 0 ? (
            <>
              <path className="spark-alan" d={alan} />
              <path className="spark-cizgi" d={yol} vectorEffect="non-scaling-stroke" />
            </>
          ) : (
            <line className="spark-bos" x1="0" x2="100" y1="60" y2="60" vectorEffect="non-scaling-stroke" />
          )}
        </svg>
        {var0 && (
          <>
            <span className="spark-nokta" style={{ left: konum, top: `${noktaY}%` }} />
            <output className="balon iterasyon-balon" style={{ left: konum }}>
              <strong>{iterasyon}</strong>
              <span>{sayiYaz(gecmis[iterasyon].enIyi)} sn</span>
            </output>
          </>
        )}
        <input
          type="range"
          className="aralik iterasyon-aralik"
          aria-label="İterasyon"
          min={0}
          max={son}
          value={iterasyon}
          disabled={!var0}
          onChange={(e) => onIterasyon(Number(e.target.value))}
        />
      </div>
      <span className="iterasyon-toplam">{var0 ? `${iterasyon} / ${son}` : '0 / 0'}</span>
    </div>
  )
}
