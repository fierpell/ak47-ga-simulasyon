import { AnimatePresence, motion } from 'motion/react'
import { sayiYaz } from '../bicim.js'
import SayacSayi from './SayacSayi.jsx'
import SlotHaritasi from './SlotHaritasi.jsx'
import AdimListesi from './AdimListesi.jsx'

function Cip({ etiket, deger, uyari }) {
  return (
    <span className={uyari ? 'istatistik uyari' : 'istatistik'}>
      <span>{etiket}</span>
      <strong>{deger}</strong>
    </span>
  )
}

function Fark({ oncekiSure, simdiSure, kiyasSayisi, onKiyasAc }) {
  if (oncekiSure === null || oncekiSure === undefined) {
    return <p className="fark yok">İlk çalıştırma · kıyaslamak için ayar değiştirip tekrar çalıştır</p>
  }
  const fark = simdiSure - oncekiSure
  if (Math.abs(fark) < 0.05) {
    return (
      <div className="fark-satir">
        <p className="fark yok">Öncekiyle aynı ({sayiYaz(oncekiSure)} sn)</p>
        {kiyasSayisi >= 2 && (
          <button type="button" className="fark-bag" onClick={onKiyasAc}>
            Kıyasla ({kiyasSayisi})
          </button>
        )}
      </div>
    )
  }
  const kisa = fark < 0
  return (
    <div className="fark-satir">
      <p className={kisa ? 'fark kisa' : 'fark uzun'}>
        {sayiYaz(oncekiSure)} → {sayiYaz(simdiSure)} sn ({kisa ? '−' : '+'}
        {sayiYaz(Math.abs(fark))} sn · {kisa ? 'bu ayar daha iyi' : 'önceki daha iyi'})
      </p>
      {kiyasSayisi >= 2 && (
        <button type="button" className="fark-bag" onClick={onKiyasAc}>
          Kıyasla ({kiyasSayisi})
        </button>
      )}
    </div>
  )
}

function Bos({ silah }) {
  return (
    <div className="bos-hal">
      <div className="bos-izgara" style={{ gridTemplateColumns: `repeat(${silah.slotSutun}, 1fr)` }} aria-hidden="true">
        {silah.parcalar.map((p) => (
          <span key={p.id} className="slot bos" />
        ))}
      </div>
      <h3>Algoritma henüz çalışmadı</h3>
      <p>Sol panelden parametreleri seçip Çalıştır&apos;a bas; {silah.parcalar.length} parçanın en kısa sırası burada adım adım açılacak.</p>
    </div>
  )
}

export default function SonucPaneli({
  silah,
  acik,
  onKapat,
  tip,
  degerlendirme,
  calisma,
  oynatma,
  oncekiSure,
  kiyasSayisi,
  onKiyasAc,
  anlik,
  kartAnahtari,
  onGit,
  onSecili,
}) {
  const aktif = oynatma.adim - 1

  return (
    <AnimatePresence initial={false}>
      {acik && (
        <motion.aside
          key="sonuc-paneli"
          className="cam panel sonuc-paneli"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <div className="panel-ust">
            <h2>Sonuç & Sıra</h2>
            <button type="button" className="panel-kapat" aria-label="Sonuç panelini gizle" onClick={onKapat}>
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 3.5L10.5 8 6 12.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          {!degerlendirme ? (
            <Bos silah={silah} />
          ) : (
            <motion.div
              key={kartAnahtari}
              className="sonuc-icerik"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.26 }}
            >
              <div className="sure-blok">
                <div className="sure-sayi">
                  <SayacSayi deger={degerlendirme.fitness} sure={anlik ? 0.12 : 0.85} />
                  <span className="sure-birim">sn</span>
                </div>
                <Fark
                  oncekiSure={oncekiSure}
                  simdiSure={calisma.enIyi.sonuc.fitness}
                  kiyasSayisi={kiyasSayisi}
                  onKiyasAc={onKiyasAc}
                />
              </div>

              <SlotHaritasi
                silah={silah}
                tip={tip}
                adimlar={degerlendirme.adimlar}
                oynanan={oynatma.adim}
                aktif={aktif}
                onGit={onGit}
                onSecili={onSecili}
              />

              <div className="istatistikler">
                {tip === 'takma' && (
                  <Cip
                    etiket="Doğru"
                    deger={`${degerlendirme.dogruParca}/${silah.parcalar.length}`}
                    uyari={degerlendirme.dogruParca < silah.parcalar.length}
                  />
                )}
                <Cip etiket="İhlal" deger={degerlendirme.ihlal} uyari={degerlendirme.ihlal > 0} />
                <Cip etiket="Alet değ." deger={degerlendirme.aletDegisimi} />
                <Cip etiket="Yön değ." deger={degerlendirme.yonDegisimi} />
                <Cip etiket="GA süresi" deger={`${sayiYaz(calisma.sureMs, 0)} ms`} />
                <Cip etiket="En iyi nesil" deger={`${calisma.enIyiyeUlasilanIterasyon}.`} />
              </div>

              <AdimListesi silah={silah} tip={tip} adimlar={degerlendirme.adimlar} aktif={aktif} onGit={onGit} onSecili={onSecili} />
            </motion.div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
