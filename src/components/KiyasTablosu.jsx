import { sayiYaz } from '../bicim.js'

const SECIM = { turnuva: 'Turnuva', rulet: 'Rulet' }
const CAPRAZLAMA = { pmx: 'PMX', ox: 'OX' }
const MUTASYON = { takas: 'Takas', ters: 'Ters çevirme', ekleme: 'Araya ekleme' }

export default function KiyasTablosu({ satirlar, tip, onTemizle }) {
  if (satirlar.length === 0) return <div className="alt-bos">Her çalıştırma buraya bir satır ekler.</div>

  const enIyi = Math.min(...satirlar.map((s) => s.sure))
  const enUzun = Math.max(...satirlar.map((s) => s.sure)) || 1

  return (
    <div className="log">
      <div className="log-ust">
        <span>{satirlar.length} çalıştırma</span>
        <button type="button" className="ikincil-dugme" onClick={onTemizle}>
          Temizle
        </button>
      </div>
      <div className="tablo-kap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Popülasyon</th>
              <th>İterasyon</th>
              <th>pc</th>
              <th>pm</th>
              <th>Elit</th>
              <th>Seçim</th>
              <th>Çaprazlama</th>
              <th>Mutasyon</th>
              <th>Tohum</th>
              <th>Süre (sn)</th>
              {tip === 'takma' && <th>Doğru parça</th>}
              <th>İhlal</th>
              <th>En iyiye ulaşılan</th>
              <th>ms</th>
            </tr>
          </thead>
          <tbody>
            {satirlar.map((s) => (
              <tr key={s.no} className={s.sure === enIyi ? 'en-iyi-satir' : ''}>
                <td>{s.no}</td>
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
                {tip === 'takma' && <td>{s.dogruParca}</td>}
                <td>{s.ihlal}</td>
                <td>{s.enIyiyeUlasilan}</td>
                <td>{sayiYaz(s.ms, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
