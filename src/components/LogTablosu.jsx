import { useEffect, useRef } from 'react'
import { logCsv } from '../ga/log.js'
import { sayiYaz, yerlesimMetni } from '../bicim.js'

function indir(sonuc, problem, silah) {
  const blob = new Blob([logCsv(sonuc, problem, silah.parcalar)], { type: 'text/csv;charset=utf-8' })
  const adres = URL.createObjectURL(blob)
  const baglanti = document.createElement('a')
  baglanti.href = adres
  baglanti.download = `${silah.csvOnEk}-${problem.tip}-log.csv`
  baglanti.click()
  URL.revokeObjectURL(adres)
}

export default function LogTablosu({ silah, sonuc, problem, secili, onSec }) {
  const kap = useRef(null)
  const takma = problem?.tip === 'takma'

  useEffect(() => {
    const kutu = kap.current
    const satir = kutu?.querySelector('tr.secili')
    if (!satir) return
    const ust = satir.offsetTop - kutu.querySelector('thead').offsetHeight
    const alt = satir.offsetTop + satir.offsetHeight
    if (ust < kutu.scrollTop) kutu.scrollTop = ust
    else if (alt > kutu.scrollTop + kutu.clientHeight) kutu.scrollTop = alt - kutu.clientHeight
  }, [secili])

  if (!sonuc) return <div className="alt-bos">Log için önce algoritmayı çalıştır.</div>

  return (
    <div className="log">
      <div className="log-ust">
        <span>{sonuc.gecmis.length} kayıt</span>
        <button type="button" className="ikincil-dugme" onClick={() => indir(sonuc, problem, silah)}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M8 2v8m0 0L5 7m3 3l3-3M3 13h10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          CSV indir
        </button>
      </div>
      <div className="tablo-kap" ref={kap}>
        <table>
          <thead>
            <tr>
              <th>İterasyon</th>
              <th>En iyi</th>
              <th>Ortalama</th>
              <th>En kötü</th>
              <th>Doğru parça</th>
              <th>İhlal</th>
              {takma && <th>Yerleşim (parça→yuva)</th>}
            </tr>
          </thead>
          <tbody>
            {sonuc.gecmis.map((k) => (
              <tr
                key={k.iterasyon}
                className={k.iterasyon === secili ? 'secili' : ''}
                onClick={() => onSec(k.iterasyon)}
              >
                <td>{k.iterasyon}</td>
                <td>{sayiYaz(k.enIyi)}</td>
                <td>{sayiYaz(k.ortalama)}</td>
                <td>{sayiYaz(k.enKotu)}</td>
                <td>{k.dogruParca}</td>
                <td>{k.ihlal}</td>
                {takma && (
                  <td title={yerlesimMetni(k.enIyiBirey, silah.parcalar, Infinity)}>
                    {yerlesimMetni(k.enIyiBirey, silah.parcalar, 6)}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
