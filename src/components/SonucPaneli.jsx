import { motion } from 'motion/react'
import { PARCALAR } from '../data/parcalar.js'
import { sayiYaz } from '../bicim.js'
import SayacSayi from './SayacSayi.jsx'
import SlotHaritasi from './SlotHaritasi.jsx'
import AdimListesi from './AdimListesi.jsx'
import { giris } from './giris.js'

function Cip({ etiket, deger, uyari }) {
  return (
    <span className={uyari ? 'istatistik uyari' : 'istatistik'}>
      <span>{etiket}</span>
      <strong>{deger}</strong>
    </span>
  )
}

function Fark({ fark }) {
  if (fark === null) return <p className="fark yok">İlk çalıştırma, kıyaslanacak sonuç yok</p>
  if (fark === 0) return <p className="fark yok">Önceki çalıştırmayla aynı süre</p>
  const kisa = fark < 0
  return (
    <p className={kisa ? 'fark kisa' : 'fark uzun'}>
      Önceki çalıştırmadan {sayiYaz(Math.abs(fark))} sn {kisa ? 'kısa' : 'uzun'}
    </p>
  )
}

function Bos() {
  return (
    <div className="bos-hal">
      <div className="bos-izgara" aria-hidden="true">
        {PARCALAR.map((p) => (
          <span key={p.id} className="slot bos" />
        ))}
      </div>
      <h3>Ayarları seç ve algoritmayı çalıştır</h3>
      <p>Algoritma 21 parçalık tüfeği en kısa sürede doğru birleştirecek sırayı arar.</p>
    </div>
  )
}

export default function SonucPaneli({
  tip,
  degerlendirme,
  calisma,
  oynatma,
  fark,
  anlik,
  kartAnahtari,
  onGit,
  onSecili,
}) {
  const aktif = oynatma.adim - 1

  return (
    <motion.aside className="cam panel sonuc-paneli" {...giris(2)}>
      <div className="panel-ust">
        <h2>Sonuç</h2>
      </div>
      {!degerlendirme ? (
        <Bos />
      ) : (
        <motion.div
          key={kartAnahtari}
          className="sonuc-icerik"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="sure-blok">
            <div className="sure-sayi">
              <SayacSayi deger={degerlendirme.fitness} sure={anlik ? 0.12 : 0.9} />
              <span className="sure-birim">sn</span>
            </div>
            <Fark fark={fark} />
          </div>

          <SlotHaritasi
            tip={tip}
            adimlar={degerlendirme.adimlar}
            oynanan={oynatma.adim}
            aktif={aktif}
            onGit={onGit}
            onSecili={onSecili}
          />

          <div className="istatistikler">
            {tip === 'takma' && <Cip etiket="Doğru parça" deger={`${degerlendirme.dogruParca}/${PARCALAR.length}`} />}
            <Cip etiket="Sıra ihlali" deger={degerlendirme.ihlal} uyari={degerlendirme.ihlal > 0} />
            <Cip etiket="Alet değişimi" deger={degerlendirme.aletDegisimi} />
            <Cip etiket="Yön değişimi" deger={degerlendirme.yonDegisimi} />
            <Cip etiket="Algoritma süresi" deger={`${sayiYaz(calisma.sureMs, 0)} ms`} />
            <Cip etiket="En iyiye ulaşılan" deger={`${calisma.enIyiyeUlasilanIterasyon}. iterasyon`} />
          </div>

          <AdimListesi tip={tip} adimlar={degerlendirme.adimlar} aktif={aktif} onGit={onGit} onSecili={onSecili} />
        </motion.div>
      )}
    </motion.aside>
  )
}
