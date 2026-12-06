import { sayiYaz } from '../bicim.js'

const SECIM = { turnuva: 'Turnuva', rulet: 'Rulet' }
const CAPRAZLAMA = { pmx: 'PMX', ox: 'OX' }
const MUTASYON = { takas: 'Takas', ters: 'Ters çevirme', ekleme: 'Araya ekleme' }

export default function KiyasTablosu({ silah, satirlar, tip, onTemizle }) {
  if (satirlar.length === 0) {
    return <div className="alt-bos">Her çalıştırma buraya eklenir; farklı ayarların sürelerini yan yana kıyaslayabilirsin.</div>
  }

  const enIyiSatir = satirlar.reduce((a, b) => (b.sure < a.sure ? b : a), satirlar[0])
  const enUzunSatir = satirlar.reduce((a, b) => (b.sure > a.sure ? b : a), satirlar[0])
  const enIyi = enIyiSatir.sure
  const enUzun = enUzunSatir.sure || 1
  const kazanc = enUzunSatir.sure - enIyiSatir.sure

  return (
    <div className="log">
      <div className="log-ust">
        <div className="kiyas-ozet">
          <span>{satirlar.length} çalıştırma</span>
          {satirlar.length >= 2 && kazanc > 0 && (
            <strong className="kiyas-karar">
              En iyi #{enIyiSatir.no} ({sayiYaz(enIyiSatir.sure)} sn · pop {enIyiSatir.populasyon}, iter {enIyiSatir.iterasyon})
              {' — '}#{enUzunSatir.no}&apos;den ({sayiYaz(enUzunSatir.sure)} sn) {sayiYaz(kazanc)} sn daha kısa
            </strong>
          )}
        </div>
        <button type="button" className="ikincil-dugme" onClick={onTemizle}>
          Temizle
        </button>
      </div>
      <div className="tablo-kap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Pop.</th>
              <th>İter.</th>
              <th>pc</th>
              <th>pm</th>
              <th>Elit</th>
              <th>Seçim</th>
              <th>Çaprazlama</th>
              <th>Mutasyon</th>
              <th>Tohum</th>
              <th>Süre (sn)</th>
              {tip === 'takma' && <th>Doğru</th>}
              <th>İhlal</th>
              <th>En iyi nesil</th>
              <th>ms</th>
            </tr>
          </thead>
          <tbody>
            {satirlar.map((s) => {
              const kazanan = s.sure === enIyi
              return (
                <tr key={s.no} className={kazanan ? 'en-iyi-satir' : ''}>
                  <td>
                    {s.no}
                    {kazanan && satirlar.length >= 2 && <span className="en-iyi-etiket">EN İYİ</span>}
                  </td>
                  <td>{s.populasyon}</td>
                  <td>{s.iterasyon}</td>
                  <td>{sayiYaz(s.caprazlamaOrani, 2)}</td>
                  <td>{sayiYaz(s.mutasyonOrani, 2)}</td>
                  <td>{s.elitSayisi}</td>
                  <td>{SECIM[s.secim]}</td>
                  <td>{CAPRAZLAMA[s.caprazlamaTipi]}</td>
                  <td>{MUTASYON[s.mutasyonTipi]}</td>
                  <td>{s.tohum}</td>
                  <td className="sure-hucre">
                    <span className="sure-cubuk" style={{ width: `${(s.sure / enUzun) * 100}%` }} />
                    <span className="sure-deger">{sayiYaz(s.sure)}</span>
                  </td>
                  {tip === 'takma' && <td>{s.dogruParca}/{silah.parcalar.length}</td>}
                  <td>{s.ihlal}</td>
                  <td>{s.enIyiyeUlasilan}</td>
                  <td>{sayiYaz(s.ms, 0)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
