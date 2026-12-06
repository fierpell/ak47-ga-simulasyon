import { useRef, useState } from 'react'
import { adimDurumu } from '../bicim.js'

const DURUM_METNI = {
  dogru: 'doğru yerde',
  yanlis: 'yanlış parça takıldı',
  ihlal: 'sıra ihlali',
}

export default function SlotHaritasi({ silah, tip, adimlar, oynanan, aktif, onGit, onSecili }) {
  const kap = useRef(null)
  const [ipucu, setIpucu] = useState(null)
  const parcalar = silah.parcalar

  const yuvaAdim = new Array(parcalar.length).fill(null)
  if (adimlar) adimlar.forEach((a, i) => (yuvaAdim[a.yuva] = { adim: a, sira: i }))

  const goster = (olay, yuva) => {
    const hucre = olay.currentTarget.getBoundingClientRect()
    const alan = kap.current.getBoundingClientRect()
    const kayit = yuvaAdim[yuva]
    if (kayit) onSecili(kayit.adim.parca)
    setIpucu({ yuva, x: hucre.left - alan.left + hucre.width / 2, y: hucre.top - alan.top, genislik: alan.width })
  }

  const gizle = () => {
    onSecili(null)
    setIpucu(null)
  }

  const ipucuMetni = (yuva) => {
    const kayit = yuvaAdim[yuva]
    const ad = parcalar[yuva].ad
    if (!kayit) return { ad, durum: 'sonuç yok' }
    const oynandi = kayit.sira < oynanan
    if (tip === 'sokme') return { ad, durum: `söküm sırası ${kayit.adim.adim}${oynandi && kayit.adim.ihlal ? ', sıra ihlali' : ''}` }
    if (!oynandi) return { ad, durum: 'henüz oynatılmadı' }
    const durum = adimDurumu(kayit.adim)
    if (durum === 'yanlis') return { ad, durum: `yanlış parça: ${parcalar[kayit.adim.parca].ad}` }
    return { ad, durum: DURUM_METNI[durum] }
  }

  return (
    <div className="slot-harita" ref={kap}>
      <div
        className="slot-izgara"
        style={{ gridTemplateColumns: `repeat(${silah.slotSutun}, 1fr)` }}
        role="list"
        aria-label="Yuva haritası"
      >
        {parcalar.map((p, yuva) => {
          const kayit = yuvaAdim[yuva]
          const oynandi = kayit && kayit.sira < oynanan
          const durum = oynandi ? adimDurumu(kayit.adim) : 'bos'
          const sinif = ['slot', durum, kayit && kayit.sira === aktif ? 'simdi' : ''].join(' ')
          return (
            <button
              key={p.id}
              type="button"
              role="listitem"
              className={sinif}
              aria-label={`${p.ad}: ${ipucuMetni(yuva).durum}`}
              onMouseEnter={(e) => goster(e, yuva)}
              onMouseLeave={gizle}
              onFocus={(e) => goster(e, yuva)}
              onBlur={gizle}
              onClick={() => kayit && onGit(kayit.sira)}
            >
              {tip === 'sokme' && kayit && <span className="slot-no">{kayit.adim.adim}</span>}
            </button>
          )
        })}
      </div>
      {ipucu && (
        <div
          className="slot-ipucu"
          style={{ left: Math.min(ipucu.genislik - 76, Math.max(76, ipucu.x)), top: ipucu.y }}
        >
          <strong>{ipucuMetni(ipucu.yuva).ad}</strong>
          <span>{ipucuMetni(ipucu.yuva).durum}</span>
        </div>
      )}
    </div>
  )
}
