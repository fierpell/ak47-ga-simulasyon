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
import VitrinBaslik from './components/VitrinBaslik.jsx'
import VitrinCubugu from './components/VitrinCubugu.jsx'
import ParcaKarti from './components/ParcaKarti.jsx'
import OynatmaKontrolleri from './components/OynatmaKontrolleri.jsx'
import SonucPaneli from './components/SonucPaneli.jsx'
import AltPanel from './components/AltPanel.jsx'
import Bildirim from './components/Bildirim.jsx'
import NesilGostergesi from './components/NesilGostergesi.jsx'
import YuklemeHalkasi from './components/YuklemeHalkasi.jsx'

const N = PARCALAR.length
const ONIZLEME_SURESI = 2200
const EN_AZ_CALISMA_SURESI = 360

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

function usePencereEn() {
  const [en, setEn] = useState(() => (typeof window === 'undefined' ? 1440 : window.innerWidth))
  useEffect(() => {
    const g = () => setEn(window.innerWidth)
    window.addEventListener('resize', g)
    return () => window.removeEventListener('resize', g)
  }, [])
  return en
}

export default function App() {
  const [sekme, setSekme] = useState('takma')
  const [sekmeler, setSekmeler] = useState({ takma: yeniSekme(), sokme: yeniSekme() })
  const [seciliParca, setSeciliParca] = useState(null)
  const [odakParca, setOdakParca] = useState(null)
  const [parcaOdakTetik, setParcaOdakTetik] = useState(0)

  const [tema, setTema] = useState('valorant')
  const [kaplama, setKaplama] = useState('orijinal')
  const [patlatma, setPatlatma] = useState(0)
  const [kameraAci, setKameraAci] = useState('oto')
  const [kameraTetik, setKameraTetik] = useState(0)
  const [otoDonus, setOtoDonus] = useState(true)
  const [etiketModu, setEtiketModu] = useState('akilli')

  const [ayarAcik, setAyarAcik] = useState(true)
  const [sonucAcik, setSonucAcik] = useState(false)
  const [inceleme, setInceleme] = useState(false)
  const [cekmeceAcik, setCekmeceAcik] = useState(false)
  const [altSekme, setAltSekme] = useState('grafik')
  const [bildirim, setBildirim] = useState(null)

  const pencereEn = usePencereEn()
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
    const zamanlayici = setTimeout(() => setBildirim(null), 4200)
    return () => clearTimeout(zamanlayici)
  }, [bildirim])

  const kameraSec = (aci) => {
    setKameraAci(aci)
    setKameraTetik((n) => n + 1)
  }

  const kameraSifirla = () => {
    setOdakParca(null)
    setKameraAci('oto')
    setKameraTetik((n) => n + 1)
  }

  useEffect(() => {
    const tus = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'Escape') {
        if (odakParca !== null) setOdakParca(null)
        else if (inceleme) setInceleme(false)
        else if (cekmeceAcik) setCekmeceAcik(false)
      } else if (e.key === ' ' && s.kayit) {
        e.preventDefault()
        onizlemeDurdur()
        if (oynatma.oynuyor) oynatma.duraklat()
        else {
          setPatlatma(0)
          oynatma.oynat()
        }
      } else if (e.key === 'ArrowLeft' && s.kayit) {
        e.preventDefault()
        onizlemeDurdur()
        oynatma.onceki()
      } else if (e.key === 'ArrowRight' && s.kayit) {
        e.preventDefault()
        onizlemeDurdur()
        oynatma.sonraki()
      } else if (e.key === 'h' || e.key === 'H') {
        setInceleme((v) => !v)
      } else if (e.key === 'e' || e.key === 'E') {
        setPatlatma((v) => (v > 0.04 ? 0 : 0.85))
      } else if (e.key === 'r' || e.key === 'R') {
        kameraSifirla()
      }
    }
    window.addEventListener('keydown', tus)
    return () => window.removeEventListener('keydown', tus)
  }, [odakParca, inceleme, cekmeceAcik, s.kayit, oynatma, onizlemeDurdur])

  const sekmeDegistir = (tip) => {
    onizlemeDurdur()
    setSekme(tip)
    setOdakParca(null)
    oynatma.duraklat()
    const varMi = !!sekmeler[tip].kayit
    oynatma.git(varMi ? N : 0)
    if (varMi) setSonucAcik(true)
  }

  const iterasyonSec = (deger) => {
    onizlemeDurdur()
    guncelle(sekme, { iterasyon: deger })
    oynatma.duraklat()
    oynatma.git(N)
  }

  const adimaGit = (indeks) => {
    onizlemeDurdur()
    setPatlatma(0)
    oynatma.duraklat()
    oynatma.git(indeks + 1)
  }

  const kiyasAc = () => {
    setAltSekme('kiyas')
    setCekmeceAcik(true)
  }

  const calistir = () => {
    const tip = sekme
    const form = formuTemizle(s.form)
    onizlemeDurdur()
    oynatma.duraklat()
    setBildirim(null)
    setOdakParca(null)
    setPatlatma(0)
    setInceleme(false)
    setKameraAci('oto')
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
          setSonucAcik(true)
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
  const oncekiSure = kiyas.length >= 2 ? kiyas[kiyas.length - 2].sure : null
  const dar = pencereEn < 1040
  const gorunenAyar = !inceleme && ayarAcik
  const gorunenSonuc = !inceleme && sonucAcik
  const solPay = gorunenAyar && !dar ? 286 : 0
  const sagPay = gorunenSonuc && !dar ? 302 : 0

  const panelPay = useMemo(
    () => ({
      sol: solPay,
      sag: sagPay,
      ust: inceleme ? 110 : 126,
      alt: inceleme ? 124 : s.kayit ? 196 : 162,
    }),
    [solPay, sagPay, inceleme, s.kayit],
  )

  const oynatmaAktif = !!s.kayit && ((sekme === 'takma' && oynatma.adim < N) || (sekme === 'sokme' && oynatma.adim > 0))
  const baslikSoluk = oynatmaAktif || (!s.kayit && kameraAci === 'tezgah') || patlatma > 0.45

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`uygulama${inceleme ? ' inceleme-modu' : ''}${s.kayit ? ' sonuc-var' : ''}${cekmeceAcik ? ' cekmece-acik' : ''}`}
        data-tema={tema}
        onPointerDownCapture={onizlemeDurdur}
        onKeyDownCapture={onizlemeDurdur}
      >
        <div className="sahne-alani">
          <Sahne
            tip={sekme}
            adimlar={degerlendirme?.adimlar}
            ilerleme={oynatma.ilerleme}
            secili={seciliParca}
            odakParca={odakParca}
            onParcaSec={setOdakParca}
            tema={tema}
            kaplama={kaplama}
            patlatma={patlatma}
            kameraAci={kameraAci}
            kameraTetik={kameraTetik}
            otoDonus={otoDonus}
            etiketModu={etiketModu}
            sonucVar={!!s.kayit}
            panelPay={panelPay}
            parcaOdakTetik={parcaOdakTetik}
          />
        </div>

        <VitrinBaslik
          tip={sekme}
          kaplama={kaplama}
          degerlendirme={degerlendirme}
          inceleme={inceleme}
          solPay={solPay}
          sagPay={sagPay}
          soluk={baslikSoluk}
          patlatma={patlatma}
        />

        <UstBar
          sekme={sekme}
          onSekme={sekmeDegistir}
          ayarAcik={ayarAcik}
          onAyarAcik={setAyarAcik}
          sonucAcik={sonucAcik}
          onSonucAcik={setSonucAcik}
          sonucSure={degerlendirme?.fitness ?? null}
          analizAcik={cekmeceAcik}
          onAnalizAcik={setCekmeceAcik}
          kiyasSayisi={kiyas.length}
          inceleme={inceleme}
          onInceleme={setInceleme}
        />

        <YuklemeHalkasi />
        <NesilGostergesi onizleme={onizleme} />

        <ParametrePaneli
          acik={gorunenAyar}
          onKapat={() => setAyarAcik(false)}
          form={s.form}
          onForm={(form) => guncelle(sekme, { form })}
          onCalistir={calistir}
          onAyar={(ayar) => guncelle(sekme, { form: { ...ayar } })}
          calisiyor={s.calisiyor}
          ayarlar={{ iyi: IYI_AYAR, kotu: KOTU_AYAR }}
        />

        <SonucPaneli
          acik={gorunenSonuc}
          onKapat={() => setSonucAcik(false)}
          tip={sekme}
          degerlendirme={degerlendirme}
          calisma={s.kayit?.sonuc}
          oynatma={oynatma}
          oncekiSure={oncekiSure}
          kiyasSayisi={kiyas.length}
          onKiyasAc={kiyasAc}
          anlik={!!onizleme}
          kartAnahtari={`${sekme}-${s.calismaNo}`}
          onGit={adimaGit}
          onSecili={setSeciliParca}
        />

        <ParcaKarti
          parcaIndeks={odakParca}
          tip={sekme}
          adimlar={degerlendirme?.adimlar}
          onKapat={() => setOdakParca(null)}
          onYakinlas={() => setParcaOdakTetik((n) => n + 1)}
          onAdimaGit={adimaGit}
          sagPay={sagPay}
        />

        <VitrinCubugu
          kameraAci={kameraAci}
          onKameraAci={kameraSec}
          onKameraSifirla={kameraSifirla}
          patlatma={patlatma}
          onPatlatma={setPatlatma}
          etiketModu={etiketModu}
          onEtiketModu={setEtiketModu}
          otoDonus={otoDonus}
          onOtoDonus={setOtoDonus}
          kaplama={kaplama}
          onKaplama={setKaplama}
          tema={tema}
          onTema={setTema}
          solPay={solPay}
          sagPay={sagPay}
          inceleme={inceleme}
        />

        {!inceleme && (
          <div className="alt-yigin">
            {s.kayit && (
              <OynatmaKontrolleri
                tip={sekme}
                oynatma={{
                  ...oynatma,
                  oynat: () => {
                    setPatlatma(0)
                    oynatma.oynat()
                  },
                }}
                sonucVar={!!s.kayit}
                adimlar={degerlendirme?.adimlar}
                onAdimGit={adimaGit}
                gecmis={s.kayit?.sonuc.gecmis}
                iterasyon={s.iterasyon}
                onIterasyon={iterasyonSec}
              />
            )}
            <AltPanel
              tip={sekme}
              kayit={s.kayit}
              iterasyon={s.iterasyon}
              onIterasyon={iterasyonSec}
              kiyas={kiyas}
              onTemizle={() => guncelle(sekme, { kiyas: [] })}
              acik={cekmeceAcik}
              onAcik={setCekmeceAcik}
              sekme={altSekme}
              onSekme={setAltSekme}
              calismaNo={s.calismaNo}
            />
          </div>
        )}

        <Bildirim bildirim={bildirim} />
      </div>
    </MotionConfig>
  )
}
