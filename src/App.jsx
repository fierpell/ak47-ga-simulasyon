import { useEffect, useMemo, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { PARCALAR } from './data/parcalar.js'
import { calistir as gaCalistir } from './ga/motor.js'
import { sokmeProblemi, takmaProblemi } from './ga/problem.js'
import { IYI_AYAR, KOTU_AYAR, VARSAYILAN } from './ga/varsayilanlar.js'
import { formuTemizle } from './parametreler.js'
import { azHareket, sayiYaz } from './bicim.js'
import { useOynatma } from './hooks/useOynatma.js'
import { useOnizleme } from './hooks/useOnizleme.js'
import UstBar from './components/UstBar.jsx'
import ParametrePaneli from './components/ParametrePaneli.jsx'
import Sahne from './components/Sahne.jsx'
import OynatmaKontrolleri from './components/OynatmaKontrolleri.jsx'
import SonucPaneli from './components/SonucPaneli.jsx'
import AltPanel from './components/AltPanel.jsx'
import Bildirim from './components/Bildirim.jsx'
import NesilGostergesi from './components/NesilGostergesi.jsx'
import YuklemeHalkasi from './components/YuklemeHalkasi.jsx'

const N = PARCALAR.length
const ONIZLEME_SURESI = 2500
const EN_AZ_CALISMA_SURESI = 450

const yeniSekme = () => ({
  form: { ...VARSAYILAN },
  kayit: null,
  iterasyon: 0,
  kiyas: [],
  calisiyor: false,
  calismaNo: 0,
})

function bildirimUret(tip, d) {
  const ihlalMetni = d.ihlal > 0 ? `${d.ihlal} sıra ihlali` : 'sıra ihlali yok'
  if (tip === 'sokme') {
    return {
      tur: d.ihlal > 0 ? 'ihlal' : 'iyi',
      metin: `Söküm tamamlandı: ${sayiYaz(d.fitness)} sn, ${ihlalMetni}`,
    }
  }
  const yanlis = N - d.dogruParca
  if (yanlis > 0) {
    return { tur: 'kotu', metin: `Montaj hatalı: ${yanlis} parça yanlış yuvada, ${ihlalMetni}` }
  }
  if (d.ihlal > 0) {
    return {
      tur: 'ihlal',
      metin: `Montaj tamamlandı: ${N} parça doğru yerde, ${ihlalMetni}, ${sayiYaz(d.fitness)} sn`,
    }
  }
  return { tur: 'iyi', metin: `Montaj tamamlandı: ${N} parça doğru yerde, ${sayiYaz(d.fitness)} sn` }
}

export default function App() {
  const [sekme, setSekme] = useState('takma')
  const [sekmeler, setSekmeler] = useState({ takma: yeniSekme(), sokme: yeniSekme() })
  const [seciliParca, setSeciliParca] = useState(null)
  const [cekmeceAcik, setCekmeceAcik] = useState(() => window.innerHeight >= 900)
  const [bildirim, setBildirim] = useState(null)
  const sekmeRef = useRef(sekme)
  sekmeRef.current = sekme
  const bittiRef = useRef(null)
  const oynatma = useOynatma(N, () => bittiRef.current?.())
  const { onizleme, baslat: onizlemeBaslat, durdur: onizlemeDurdur } = useOnizleme()

  const s = sekmeler[sekme]
  const guncelle = (tip, yama) =>
    setSekmeler((onceki) => ({
      ...onceki,
      [tip]: { ...onceki[tip], ...(typeof yama === 'function' ? yama(onceki[tip]) : yama) },
    }))

  const degerlendirme = useMemo(() => {
    if (!s.kayit) return null
    const birey = s.kayit.sonuc.gecmis[s.iterasyon].enIyiBirey
    return s.kayit.problem.degerlendir(birey)
  }, [s.kayit, s.iterasyon])

  bittiRef.current = () => {
    if (!degerlendirme) return
    setBildirim({ id: Date.now(), ...bildirimUret(sekme, degerlendirme) })
  }

  useEffect(() => {
    if (!bildirim) return undefined
    const zamanlayici = setTimeout(() => setBildirim(null), 4000)
    return () => clearTimeout(zamanlayici)
  }, [bildirim])

  const sekmeDegistir = (tip) => {
    onizlemeDurdur()
    setSekme(tip)
    oynatma.duraklat()
    oynatma.git(sekmeler[tip].kayit ? N : 0)
  }

  const iterasyonSec = (deger) => {
    onizlemeDurdur()
    guncelle(sekme, { iterasyon: deger })
    oynatma.duraklat()
    oynatma.git(N)
  }

  const adimaGit = (indeks) => {
    onizlemeDurdur()
    oynatma.duraklat()
    oynatma.git(indeks + 1)
  }

  const calistir = () => {
    const tip = sekme
    const form = formuTemizle(s.form)
    onizlemeDurdur()
    oynatma.duraklat()
    setBildirim(null)
    guncelle(tip, { form, calisiyor: true })
    const baslangic = performance.now()
    requestAnimationFrame(() =>
      setTimeout(() => {
        const problem = tip === 'takma' ? takmaProblemi() : sokmeProblemi()
        const sonuc = gaCalistir(problem, form)
        const en = sonuc.enIyi.sonuc
        const son = sonuc.gecmis.length - 1
        const onizleyecek = tip === 'takma' && !azHareket()
        const bitir = () => {
          guncelle(tip, (o) => ({
            calisiyor: false,
            kayit: { sonuc, problem },
            iterasyon: onizleyecek ? 0 : son,
            calismaNo: o.calismaNo + 1,
            kiyas: [
              ...o.kiyas,
              {
                no: o.calismaNo + 1,
                ...form,
                sure: en.fitness,
                dogruParca: en.dogruParca,
                ihlal: en.ihlal,
                enIyiyeUlasilan: sonuc.enIyiyeUlasilanIterasyon,
                ms: sonuc.sureMs,
              },
            ],
          }))
          if (sekmeRef.current !== tip) return
          if (onizleyecek) {
            oynatma.git(N)
            onizlemeBaslat({
              son,
              sure: ONIZLEME_SURESI,
              onAdim: (n) => guncelle(tip, { iterasyon: n }),
              onBitti: () => {
                guncelle(tip, { iterasyon: son })
                oynatma.basa()
                oynatma.oynat()
              },
            })
          } else {
            oynatma.basa()
            oynatma.oynat()
          }
        }
        const bekleme = Math.max(0, EN_AZ_CALISMA_SURESI - (performance.now() - baslangic))
        setTimeout(bitir, bekleme)
      }, 0),
    )
  }

  const kiyas = s.kiyas
  const fark = kiyas.length >= 2 ? kiyas[kiyas.length - 1].sure - kiyas[kiyas.length - 2].sure : null

  return (
    <MotionConfig reducedMotion="user">
      <div className="uygulama" onPointerDownCapture={onizlemeDurdur} onKeyDownCapture={onizlemeDurdur}>
        <UstBar sekme={sekme} onSekme={sekmeDegistir} />
        <main className="govde">
          <div className="sahne-alani">
            <Sahne
              tip={sekme}
              adimlar={degerlendirme?.adimlar}
              ilerleme={oynatma.ilerleme}
              ipucu={!s.kayit}
              secili={seciliParca}
            />
          </div>
          <YuklemeHalkasi />
          <NesilGostergesi onizleme={onizleme} />
          <ParametrePaneli
            form={s.form}
            onForm={(form) => guncelle(sekme, { form })}
            onCalistir={calistir}
            onAyar={(ayar) => guncelle(sekme, { form: { ...ayar } })}
            calisiyor={s.calisiyor}
            ayarlar={{ iyi: IYI_AYAR, kotu: KOTU_AYAR }}
          />
          <SonucPaneli
            tip={sekme}
            degerlendirme={degerlendirme}
            calisma={s.kayit?.sonuc}
            oynatma={oynatma}
            fark={fark}
            anlik={!!onizleme}
            kartAnahtari={`${sekme}-${s.calismaNo}`}
            onGit={adimaGit}
            onSecili={setSeciliParca}
          />
        </main>
        <OynatmaKontrolleri
          tip={sekme}
          oynatma={oynatma}
          sonucVar={!!s.kayit}
          adimlar={degerlendirme?.adimlar}
          onAdimGit={adimaGit}
          gecmis={s.kayit?.sonuc.gecmis}
          iterasyon={s.iterasyon}
          onIterasyon={iterasyonSec}
        />
        <AltPanel
          tip={sekme}
          kayit={s.kayit}
          iterasyon={s.iterasyon}
          onIterasyon={iterasyonSec}
          kiyas={kiyas}
          onTemizle={() => guncelle(sekme, { kiyas: [] })}
          acik={cekmeceAcik}
          onAcik={setCekmeceAcik}
          calismaNo={s.calismaNo}
        />
        <Bildirim bildirim={bildirim} />
      </div>
    </MotionConfig>
  )
}
