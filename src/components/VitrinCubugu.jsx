import { KAMERA_ACILARI } from '../sahne/kamera.js'
import { kaplamaSecenekleri, TEMA_LISTESI } from '../sahne/temalar.js'

const ETIKET_MODLARI = [
  { id: 'akilli', etiket: 'Akıllı' },
  { id: 'tumu', etiket: 'Tümü' },
  { id: 'hatalar', etiket: 'Hata' },
  { id: 'kapali', etiket: 'Gizli' },
]

export default function VitrinCubugu({
  silah,
  kameraAci,
  onKameraAci,
  onKameraSifirla,
  patlatma,
  onPatlatma,
  etiketModu,
  onEtiketModu,
  otoDonus,
  onOtoDonus,
  kaplama,
  onKaplama,
  tema,
  onTema,
  solPay,
  sagPay,
  inceleme,
}) {
  return (
    <div
      className={`vitrin-cubuk-kap${inceleme ? ' tam' : ''}`}
      style={{ left: `${solPay}px`, right: `${sagPay}px` }}
    >
      <div className="kaplama-seridi" role="radiogroup" aria-label="Silah kaplaması">
        {kaplamaSecenekleri(silah).map((k) => {
          const aktif = kaplama === k.id
          return (
            <button
              key={k.id}
              type="button"
              role="radio"
              aria-checked={aktif}
              className={aktif ? 'kaplama-kart aktif' : 'kaplama-kart'}
              title={`${k.ad} — ${k.altAd}`}
              onClick={() => onKaplama(k.id)}
            >
              <span
                className="kaplama-renk"
                style={{
                  background: `linear-gradient(135deg, ${k.swatches[0]} 0%, ${k.swatches[1]} 58%, ${k.swatches[2]} 100%)`,
                }}
              />
              <span className="kaplama-yazi">{k.ad.split(' ')[0]}</span>
            </button>
          )
        })}
      </div>

      <div className="vitrin-cubuk cam">
        <div className="vc-grup" role="group" aria-label="Kamera açısı">
          <span className="vc-baslik">Açı</span>
          <div className="vc-butonlar">
            {KAMERA_ACILARI.map((a) => (
              <button
                key={a.id}
                type="button"
                className={kameraAci === a.id ? 'vc-btn aktif' : 'vc-btn'}
                onClick={() => onKameraAci(a.id)}
              >
                {a.etiket}
              </button>
            ))}
          </div>
        </div>

        <span className="vc-ayrac" />

        <div className="vc-grup vc-patlat">
          <button
            type="button"
            className={patlatma > 0.04 ? 'vc-ikon-btn aktif' : 'vc-ikon-btn'}
            title="Patlatılmış görünüm (E)"
            aria-label="Patlatılmış görünüm aç/kapat"
            onClick={() => onPatlatma(patlatma > 0.04 ? 0 : 0.85)}
          >
            <svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M6 6L2.5 2.5M12 6l3.5-3.5M6 12l-3.5 3.5M12 12l3.5 3.5" strokeLinecap="round" />
              <rect x="6.5" y="6.5" width="5" height="5" rx="0.8" />
            </svg>
            <span>Patlat</span>
          </button>
          <input
            type="range"
            className="vc-range"
            aria-label="Patlatma oranı"
            min={0}
            max={1}
            step={0.01}
            value={patlatma}
            style={{ '--p': `${Math.round(patlatma * 100)}%` }}
            onChange={(e) => onPatlatma(Number(e.target.value))}
          />
          <span className="vc-deger">%{Math.round(patlatma * 100)}</span>
        </div>

        <span className="vc-ayrac" />

        <div className="vc-grup" role="group" aria-label="Numara etiketleri">
          <span className="vc-baslik">Etiket</span>
          <div className="vc-butonlar">
            {ETIKET_MODLARI.map((m) => (
              <button
                key={m.id}
                type="button"
                className={etiketModu === m.id ? 'vc-btn aktif' : 'vc-btn'}
                onClick={() => onEtiketModu(m.id)}
              >
                {m.etiket}
              </button>
            ))}
          </div>
        </div>

        <span className="vc-ayrac" />

        <div className="vc-grup vc-araclar">
          <button
            type="button"
            className={otoDonus ? 'vc-ikon-btn sadece aktif' : 'vc-ikon-btn sadece'}
            title="Hafif vitrin salınımı"
            aria-label="Vitrin salınımı"
            aria-pressed={otoDonus}
            onClick={() => onOtoDonus(!otoDonus)}
          >
            <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M16.5 10a6.5 6.5 0 1 1-1.6-4.3" strokeLinecap="round" />
              <path d="M16.5 3.5v3.2h-3.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            className="vc-ikon-btn sadece"
            title="Kamerayı sıfırla (R)"
            aria-label="Kamerayı sıfırla"
            onClick={onKameraSifirla}
          >
            <svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7">
              <circle cx="10" cy="10" r="3" />
              <path d="M10 2.5v2.5M10 15v2.5M2.5 10H5M15 10h2.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <span className="vc-ayrac" />

        <div className="vc-temalar" role="radiogroup" aria-label="Sahne atmosferi">
          {TEMA_LISTESI.map((t) => {
            const aktif = tema === t.id
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={aktif}
                className={aktif ? 'tema-nokta aktif' : 'tema-nokta'}
                title={t.ad}
                aria-label={t.ad}
                style={{ '--t': t.nokta }}
                onClick={() => onTema(t.id)}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
