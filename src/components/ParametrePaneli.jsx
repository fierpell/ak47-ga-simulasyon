import { motion } from 'motion/react'
import { ALANLAR, CAPRAZLAMALAR, MUTASYONLAR, SECIMLER } from '../parametreler.js'
import Kaydirici from './Kaydirici.jsx'
import Segment from './Segment.jsx'
import { giris } from './giris.js'

const alan = (anahtar) => ALANLAR.find((a) => a.anahtar === anahtar)
const TOHUM = alan('tohum')

function Grup({ no, baslik, children }) {
  return (
    <section className="grup">
      <h3 className="grup-baslik">
        <span className="grup-no">{no}</span>
        {baslik}
      </h3>
      <div className="grup-icerik">{children}</div>
    </section>
  )
}

function Operator({ etiket, ad, deger, secenekler, onDegis }) {
  return (
    <div className="operator">
      <span className="operator-etiket">{etiket}</span>
      <Segment ad={ad} boyut="kucuk" etiket={etiket} deger={deger} secenekler={secenekler} onDegis={onDegis} />
    </div>
  )
}

export default function ParametrePaneli({ form, onForm, onCalistir, onAyar, calisiyor, ayarlar }) {
  const degistir = (anahtar, deger) => onForm({ ...form, [anahtar]: deger })
  const kaydirici = (anahtar) => (
    <Kaydirici
      key={anahtar}
      alan={alan(anahtar)}
      deger={form[anahtar]}
      onDegis={(v) => degistir(anahtar, v)}
      pasif={anahtar === 'turnuvaBoyutu' && form.secim !== 'turnuva'}
    />
  )

  return (
    <motion.aside className="cam panel ayar-paneli" {...giris(1)}>
      <div className="panel-ust">
        <h2>Ayarlar</h2>
      </div>
      <div className="panel-govde ayar-govde">
        <div className="hazir-ayarlar">
          <button type="button" className="ayar-karti" onClick={() => onAyar(ayarlar.iyi)} disabled={calisiyor}>
            <strong>İyi ayar</strong>
            <span>Doğru ve kısa sürede birleşir</span>
          </button>
          <button type="button" className="ayar-karti kotu" onClick={() => onAyar(ayarlar.kotu)} disabled={calisiyor}>
            <strong>Kötü ayar</strong>
            <span>Hızlı ama hatalı, parçalar karışır</span>
          </button>
        </div>

        <Grup no="1" baslik="Popülasyon">
          {kaydirici('populasyon')}
          {kaydirici('iterasyon')}
        </Grup>
        <Grup no="2" baslik="Evrim oranları">
          {kaydirici('caprazlamaOrani')}
          {kaydirici('mutasyonOrani')}
          {kaydirici('elitSayisi')}
          {kaydirici('turnuvaBoyutu')}
        </Grup>
        <Grup no="3" baslik="Operatörler">
          <Operator etiket="Seçim" ad="secim" deger={form.secim} secenekler={SECIMLER} onDegis={(v) => degistir('secim', v)} />
          <Operator
            etiket="Çaprazlama tipi"
            ad="capraz"
            deger={form.caprazlamaTipi}
            secenekler={CAPRAZLAMALAR}
            onDegis={(v) => degistir('caprazlamaTipi', v)}
          />
          <Operator
            etiket="Mutasyon tipi"
            ad="mutasyon"
            deger={form.mutasyonTipi}
            secenekler={MUTASYONLAR}
            onDegis={(v) => degistir('mutasyonTipi', v)}
          />
        </Grup>
        <Grup no="4" baslik="Tohum">
          <div className="tohum-satir">
            <input
              type="number"
              className="sayi-kutusu tohum-kutu"
              aria-label="Tohum"
              min={TOHUM.min}
              max={TOHUM.max}
              step={TOHUM.adim}
              value={form.tohum}
              onChange={(e) => degistir('tohum', e.target.value)}
            />
            <motion.button
              type="button"
              className="zar-dugme"
              aria-label="Rastgele tohum üret"
              whileTap={{ rotate: 180, scale: 0.92 }}
              transition={{ duration: 0.25 }}
              onClick={() => degistir('tohum', Math.floor(Math.random() * (TOHUM.max + 1)))}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
                <circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" stroke="none" />
                <circle cx="15.5" cy="8.5" r="1.3" fill="currentColor" stroke="none" />
                <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
                <circle cx="8.5" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
                <circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
              </svg>
            </motion.button>
          </div>
        </Grup>
      </div>
      <div className="panel-alt">
        <motion.button
          type="button"
          className={calisiyor ? 'ana-dugme calisiyor' : 'ana-dugme'}
          onClick={onCalistir}
          disabled={calisiyor}
          whileTap={{ scale: 0.98 }}
        >
          <span>{calisiyor ? 'Çalışıyor…' : 'Algoritmayı çalıştır'}</span>
        </motion.button>
      </div>
    </motion.aside>
  )
}
