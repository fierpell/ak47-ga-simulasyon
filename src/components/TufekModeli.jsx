import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Outlines, Trail, useGLTF } from '@react-three/drei'
import { BufferAttribute, BufferGeometry, Color, Line as ThreeLine, LineDashedMaterial, MathUtils, Vector3 } from 'three'
import { SABITLER, SILAHLAR, VARSAYILAN_SILAH_ID } from '../data/silahlar.js'
import { kucukHarf, yuvaAdi } from '../bicim.js'
import { modeliHazirla } from '../sahne/model.js'
import {
  adimUclari,
  easeOutCubic,
  patlatmaPozu,
  pozlariHesapla,
  ustelKatsayi,
  yayNoktasi,
} from '../sahne/poz.js'
import {
  ACI_AYARLARI,
  aciKutusu,
  kameraYerlesimi,
  parcaKameraYerlesimi,
} from '../sahne/kamera.js'
import {
  cezaIcerigi,
  cizgiGuncelle,
  etiketYerlestir,
  goster,
  katmanKur,
  konumla,
} from '../sahne/etiketler.js'
import { KAPLAMALAR, TEMALAR } from '../sahne/temalar.js'
import Ortam from '../sahne/Ortam.jsx'

export const MODEL_YOLU = './models/m249.glb'

const ZUMRUT = new Color('#10b981')
const KIRMIZI = new Color('#ff4655')
const TURUNCU = new Color('#ff922b')
const IZ_RENGI = new Color('#34d399').multiplyScalar(2.1)
const IZ_KIRMIZI = new Color('#ff4655').multiplyScalar(2.3)
const IZ_TURUNCU = new Color('#ff922b').multiplyScalar(2.2)

const DURUM_RENGI = { aktif: ZUMRUT, yanlis: KIRMIZI, ihlal: TURUNCU }
const DURUM_YOGUNLUK = { aktif: 0.42, yanlis: 0.58, ihlal: 0.52 }
const TAMAMLANDI = { takma: ['yerinde', 'yanlis', 'ihlal'], sokme: ['masada', 'ihlal'] }

const HALKA_SAYISI = 5
const CEZA_SAYISI = 4
const OK_NOKTA = 24
const BOSTA_MS = 4200

const ONC = new Vector3()
const GECICI = new Vector3()
const GECICI2 = new Vector3()
const NOKTA = new Vector3()
const CIKIS = new Color()
const YUKARI = new Vector3(0, 1, 0)
const BAZ_RENK = new Color()
const KAPLAMA_EMIS = new Color()

const sar = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2))

function cezaSatirlari(adim, tip) {
  const satirlar = []
  if (tip === 'takma' && adim.yanlis) {
    satirlar.push({ metin: `+${SABITLER.YANLIS_YUVA} sn yanlış yuva`, renk: '#ff7b86' })
  }
  if (adim.ihlal) {
    satirlar.push({ metin: `+${SABITLER.SIRA_IHLALI} sn sıra ihlali`, renk: '#ffae5c' })
  }
  return satirlar
}

function durumKur(model) {
  const n = model.parcalar.length
  const eksenKonum = new BufferAttribute(new Float32Array(n * 6), 3)
  const eksenGeo = new BufferGeometry()
  eksenGeo.setAttribute('position', eksenKonum)

  const okKonum = new BufferAttribute(new Float32Array(OK_NOKTA * 3), 3)
  const okMesafe = new BufferAttribute(new Float32Array(OK_NOKTA), 1)
  const okGeo = new BufferGeometry()
  okGeo.setAttribute('position', okKonum)
  okGeo.setAttribute('lineDistance', okMesafe)

  const okMat = new LineDashedMaterial({
    color: '#34d399',
    dashSize: model.boy * 0.022,
    gapSize: model.boy * 0.014,
    transparent: true,
    opacity: 0.95,
    depthTest: false,
    toneMapped: false,
  })
  const okNesne = new ThreeLine(okGeo, okMat)
  okNesne.visible = false
  okNesne.frustumCulled = false
  okNesne.renderOrder = 6

  return {
    katman: null,
    tip: undefined,
    adimlar: undefined,
    ilerleme: 0,
    hover: -1,
    aktif: -1,
    aktifDurum: 'dogru',
    donus: 0,
    sallanma: 0,
    birlesik: 1,
    yerindeOran: 1,
    aktifVar: false,
    tepsiGorunur: false,
    sonDokunma: -Infinity,
    surukleme: false,
    tikBasi: null,
    kameraAktif: false,
    kameraHedefPos: new Vector3(),
    kameraHedefBak: new Vector3(),
    sonOtoMod: '',
    halkaSira: 0,
    cezaSira: 0,
    eksenGeo,
    okGeo,
    okMat,
    okNesne,
    parcalar: model.parcalar.map(() => ({
      hazir: false,
      raw: new Vector3(),
      ofset: new Vector3(),
      konum: new Vector3(),
      yuzme: 0,
      durum: null,
      emis: new Color(0, 0, 0),
      yog: 0,
      flash: { t0: -100, renk: ZUMRUT },
      sars: -100,
      rozetMetin: '',
      rozetSinif: '',
      lx: 0,
      ly: 0,
      lHazir: false,
    })),
    halkalar: Array.from({ length: HALKA_SAYISI }, () => ({ t0: -100, pos: new Vector3(), renk: new Color(), r: 1 })),
    cezalar: Array.from({ length: CEZA_SAYISI }, () => ({ t0: -100, pos: new Vector3() })),
  }
}

export default function TufekModeli({
  silah = SILAHLAR[VARSAYILAN_SILAH_ID],
  tip,
  adimlar,
  ilerleme,
  secili = null,
  odakParca = null,
  onParcaSec,
  azHareket = false,
  katman,
  tema = 'valorant',
  kaplama = 'orijinal',
  patlatma = 0,
  kameraAci = 'oto',
  kameraTetik = 0,
  otoDonus = true,
  etiketModu = 'akilli',
  sonucVar = false,
  panelPay = { sol: 0, sag: 0, ust: 64, alt: 130 },
  parcaOdakTetik = 0,
}) {
  const parcalarVeri = silah.parcalar
  const asamalarVeri = silah.asamalar
  const { scene } = useGLTF(silah.modelYolu)
  const { camera, size, gl } = useThree()
  const model = useMemo(
    () => modeliHazirla(scene, gl.capabilities.getMaxAnisotropy(), parcalarVeri, silah.masaSatir),
    [scene, gl, parcalarVeri, silah.masaSatir],
  )
  const d = useMemo(() => durumKur(model), [model])
  const [aktifBilgi, setAktifBilgi] = useState({ idx: -1, durum: 'dogru' })
  const [tepsiAcik, setTepsiAcik] = useState(false)

  const kontrol = useRef()
  const donusGrubu = useRef()
  const icGrup = useRef()
  const hedefler = useRef([])
  const halkaMeshleri = useRef([])
  const hedefHalka = useRef()
  const basHalka = useRef()
  const isaret = useRef()
  const okKoni = useRef()
  const eksenNesne = useRef()
  const ilkKuruldu = useRef(false)

  const temaVeri = TEMALAR[tema] ?? TEMALAR.valorant
  const kaplamaVeri = KAPLAMALAR[kaplama] ?? KAPLAMALAR.orijinal
  const vurguRenk = useMemo(() => new Color(temaVeri.vurgu), [temaVeri.vurgu])

  const adimMap = useMemo(() => {
    const dizi = parcalarVeri.map(() => null)
    adimlar?.forEach((a, k) => {
      if (a.parca < dizi.length) dizi[a.parca] = { ...a, sira: k + 1 }
    })
    return dizi
  }, [adimlar, parcalarVeri])

  const payOrani = useMemo(
    () => ({
      solOran: panelPay.sol / Math.max(1, size.width),
      sagOran: panelPay.sag / Math.max(1, size.width),
      ustOran: panelPay.ust / Math.max(1, size.height),
      altOran: panelPay.alt / Math.max(1, size.height),
    }),
    [panelPay.sol, panelPay.sag, panelPay.ust, panelPay.alt, size.width, size.height],
  )

  const uzaklikReferans = useMemo(
    () => kameraYerlesimi(model.sinir, camera.fov, size.width / Math.max(1, size.height)).uzaklik,
    [model, camera.fov, size.width, size.height],
  )

  const hedefYerlesimHesapla = (mod, pOran) => {
    const enBoy = size.width / Math.max(1, size.height)
    const ayar = mod === 'vitrin' ? (silah.vitrinAci ?? ACI_AYARLARI.vitrin) : (ACI_AYARLARI[mod] ?? silah.vitrinAci ?? ACI_AYARLARI.vitrin)
    const kutu = aciKutusu(model, mod, pOran, silah.patlatmaPay)
    return kameraYerlesimi(kutu, camera.fov, enBoy, {
      ...ayar,
      ...payOrani,
    })
  }

  useEffect(() => {
    const renk = BAZ_RENK.set(kaplamaVeri.renk)
    const envCarpan = silah.envCarpan ?? 1
    const puruzTaban = silah.puruzTaban ?? 0.14
    model.parcalar.forEach((p) => {
      p.materyaller.forEach((m) => {
        if (m.userData.camMi || m.userData.nisangahMi) return
        if (m.userData.bazRenk) m.color.copy(m.userData.bazRenk).multiply(renk)
        m.roughness = MathUtils.clamp(m.userData.bazPuruz * kaplamaVeri.puruzCarpan, puruzTaban, 1)
        m.envMapIntensity = kaplamaVeri.env * envCarpan
        m.needsUpdate = true
      })
    })
  }, [model, kaplamaVeri, silah.envCarpan, silah.puruzTaban])

  useEffect(() => {
    if (!ilkKuruldu.current) {
      ilkKuruldu.current = true
      const bas = hedefYerlesimHesapla('vitrin', patlatma)
      camera.position.copy(bas.konum)
      camera.near = Math.max(0.5, uzaklikReferans / 180)
      camera.far = uzaklikReferans * 24
      camera.updateProjectionMatrix()
      camera.layers.enable(1)
      kontrol.current.target.copy(bas.merkez)
      kontrol.current.update()
      d.sonOtoMod = 'vitrin'
      return
    }
    const mod = kameraAci === 'oto' ? (tepsiAcik ? 'tezgah' : 'vitrin') : kameraAci
    const h = hedefYerlesimHesapla(mod, patlatma)
    d.kameraHedefPos.copy(h.konum)
    d.kameraHedefBak.copy(h.merkez)
    d.kameraAktif = true
    d.sonOtoMod = mod
  }, [kameraAci, kameraTetik, payOrani.solOran, payOrani.sagOran, payOrani.ustOran, payOrani.altOran, size.width, size.height])

  const patlatmaKademe = Math.round(patlatma * 5)

  useEffect(() => {
    if (!ilkKuruldu.current) return
    const mod = kameraAci === 'oto' ? (tepsiAcik ? 'tezgah' : 'vitrin') : kameraAci
    if (kameraAci !== 'oto' && mod !== 'vitrin' && mod !== 'ust') return
    const h = hedefYerlesimHesapla(mod, patlatma)
    d.kameraHedefPos.copy(h.konum)
    d.kameraHedefBak.copy(h.merkez)
    d.kameraAktif = true
    d.sonOtoMod = mod
  }, [tepsiAcik, patlatmaKademe])

  useEffect(() => {
    if (!parcaOdakTetik || odakParca === null || odakParca === undefined) return
    const s = d.parcalar[odakParca]
    const parca = model.parcalar[odakParca]
    if (!s || !parca || !icGrup.current) return
    icGrup.current.updateMatrixWorld(true)
    const dunyaMerkez = s.konum.clone().applyMatrix4(icGrup.current.matrixWorld)
    const h = parcaKameraYerlesimi(
      dunyaMerkez,
      parca.boyut,
      model.boy,
      camera.fov,
      size.width / Math.max(1, size.height),
      payOrani,
    )
    d.kameraHedefPos.copy(h.konum)
    d.kameraHedefBak.copy(h.merkez)
    d.kameraAktif = true
    d.sonDokunma = performance.now()
  }, [parcaOdakTetik])

  useEffect(() => {
    const kok = katman.current
    if (!kok) return undefined
    const kur = katmanKur(kok, parcalarVeri)
    d.katman = kur
    return () => {
      kur.temizle()
      d.katman = null
    }
  }, [katman, d, parcalarVeri])

  useEffect(() => {
    ;[eksenNesne.current, d.okNesne, okKoni.current, hedefHalka.current, basHalka.current, ...halkaMeshleri.current].forEach(
      (o) => o?.layers.set(1),
    )
  }, [d])

  useEffect(
    () => () => {
      d.eksenGeo.dispose()
      d.okGeo.dispose()
      d.okMat.dispose()
    },
    [d],
  )

  const vurguluIndeks = secili !== null && secili !== undefined ? secili : odakParca
  const seciliMeshler = useMemo(
    () => (vurguluIndeks === null || vurguluIndeks === undefined ? [] : model.parcalar[vurguluIndeks]?.meshler ?? []),
    [vurguluIndeks, model],
  )
  const yuzmeGenligi = model.boy * 0.0085
  const pivot = model.tufekMerkez

  const olay = (i, p, zaman) => {
    const adim = adimlar[p.adim - 1]
    if (!adim) return
    const yuvaNo = tip === 'takma' ? adim.yuva : i
    const merkez = tip === 'takma' ? model.dinlenme[adim.yuva] : model.masa[i]
    const yuva = model.parcalar[yuvaNo]
    const renk = tip === 'takma' && adim.yanlis ? KIRMIZI : adim.ihlal ? TURUNCU : ZUMRUT
    const s = d.parcalar[i]
    s.flash.t0 = zaman
    s.flash.renk = renk
    const halka = d.halkalar[d.halkaSira++ % HALKA_SAYISI]
    halka.t0 = zaman
    halka.pos.set(merkez[0], merkez[1], merkez[2])
    halka.renk.copy(renk).multiplyScalar(2.1)
    halka.r = MathUtils.clamp(Math.max(yuva.boyut.x, yuva.boyut.y) * 0.42, model.boy * 0.04, model.boy * 0.115)
    if (tip === 'takma' && adim.yanlis && !azHareket) s.sars = zaman
    const satirlar = cezaSatirlari(adim, tip)
    if (satirlar.length && d.katman) {
      const sira = d.cezaSira++ % CEZA_SAYISI
      const ceza = d.cezalar[sira]
      ceza.t0 = zaman
      ceza.pos.set(merkez[0], merkez[1] + yuva.boyut.y / 2 + model.boy * 0.032, merkez[2])
      cezaIcerigi(d.katman.cezalar[sira], satirlar)
    }
  }

  useFrame((state, delta) => {
    const kt = d.katman
    const dt = Math.min(delta, 0.05)
    const zaman = state.clock.elapsedTime
    const il = ilerleme.current
    const n = parcalarVeri.length
    const boy = model.boy
    const ic = icGrup.current
    const kamera = state.camera
    const { width: en, height: yuk } = state.size

    if (d.kameraAktif && kontrol.current) {
      const k = ustelKatsayi(dt, azHareket ? 0.02 : 0.17)
      kamera.position.lerp(d.kameraHedefPos, k)
      kontrol.current.target.lerp(d.kameraHedefBak, k)
      kontrol.current.update()
      if (
        kamera.position.distanceTo(d.kameraHedefPos) < boy * 0.002 &&
        kontrol.current.target.distanceTo(d.kameraHedefBak) < boy * 0.002
      ) {
        d.kameraAktif = false
      }
    }

    const sekmeDegisti = d.tip !== tip
    const adimDegisti = sekmeDegisti || d.adimlar !== adimlar
    const fark = il - d.ilerleme
    const zipla = adimDegisti || Math.abs(fark) > 0.45
    const ileri = !adimDegisti && fark > 0 && fark <= 1.1
    d.tip = tip
    d.adimlar = adimlar
    d.ilerleme = il
    const tau = azHareket ? 0.03 : 0.095

    const bosta = otoDonus && performance.now() - d.sonDokunma > BOSTA_MS && !d.surukleme && odakParca === null
    d.birlesik += (d.yerindeOran ** 2 - d.birlesik) * ustelKatsayi(dt, 0.35)
    if (azHareket) {
      d.donus = 0
      d.sallanma = 0
    } else if (bosta) {
      d.sallanma += dt * 0.42
      if (!sonucVar || d.yerindeOran > 0.88) {
        d.donus += dt * 0.16 * (d.aktifVar ? 0.15 : 1)
      } else {
        d.donus -= sar(d.donus) * Math.min(1, dt * 2.5)
      }
    }
    const yuzeySallanma = azHareket ? 0 : Math.sin(zaman * 0.85) * boy * 0.005 * d.birlesik
    donusGrubu.current.rotation.y =
      bosta && (!sonucVar || d.yerindeOran > 0.88)
        ? Math.sin(d.donus) * 0.24
        : sar(d.donus) * 0.2 * d.birlesik
    donusGrubu.current.rotation.x = azHareket ? 0 : Math.sin(zaman * 0.55) * 0.018 * d.birlesik
    donusGrubu.current.position.y = yuzeySallanma
    donusGrubu.current.updateMatrixWorld(true)
    kamera.updateMatrixWorld()

    const proje = (v) => {
      NOKTA.copy(v).applyMatrix4(ic.matrixWorld).project(kamera)
      NOKTA.x = (NOKTA.x * 0.5 + 0.5) * en
      NOKTA.y = (-NOKTA.y * 0.5 + 0.5) * yuk
      return NOKTA.z < 1
    }

    const tezgahOnizleme = !sonucVar && tip === 'takma' && kameraAci === 'tezgah'
    let poz
    if (!sonucVar) {
      poz = model.dinlenme.map((m, i) => ({
        merkez: tezgahOnizleme ? model.masa[i] : m,
        durum: tezgahOnizleme ? 'masada' : 'yerinde',
        adim: null,
        t: 0,
        titreme: 0,
      }))
    } else {
      poz = pozlariHesapla({
        tip,
        adimlar,
        ilerleme: il,
        dinlenme: model.dinlenme,
        masa: model.masa,
        yonler: model.yonler,
        boy,
      })
    }

    const tamam = TAMAMLANDI[tip]
    const eksenKonum = d.eksenGeo.attributes.position
    let aktif = -1
    let aktifDurum = 'dogru'
    let yerinde = 0
    let masadaSayi = 0
    let patlatmaCizgiVar = false

    KAPLAMA_EMIS.set(kaplamaVeri.temelEmis)

    const gorunenEtiketler = []
    let tufekMinY = Infinity
    let tufekMaxY = -Infinity

    const herhangiAktif = poz.some((p) => p.durum === 'aktif')

    poz.forEach((p, i) => {
      const s = d.parcalar[i]
      const parca = model.parcalar[i]
      const pBilgi = parcalarVeri[i]
      const hover = d.hover === i
      const secilmis = vurguluIndeks === i
      const odakBaska = odakParca !== null && odakParca !== undefined && odakParca !== i

      const yuvadaMi = p.durum === 'yerinde' || (tip === 'takma' && (p.durum === 'yanlis' || p.durum === 'ihlal'))
      let merkez = p.merkez
      const patlatmaUygula = yuvadaMi && patlatma > 0.002 && !herhangiAktif
      if (patlatmaUygula) {
        const yuvaId = sonucVar && adimMap[i] && tip === 'takma' ? parcalarVeri[adimMap[i].yuva].id : pBilgi.id
        merkez = patlatmaPozu(p.merkez, yuvaId, boy, patlatma, silah.patlatmaOfset)
        patlatmaCizgiVar = true
      }

      ONC.set(merkez[0], merkez[1], merkez[2])
      if (!s.hazir) {
        s.raw.copy(ONC)
        s.hazir = true
      } else if (zipla) {
        s.ofset.add(s.raw).sub(ONC)
      }
      s.raw.copy(ONC)
      s.ofset.multiplyScalar(Math.exp(-dt / tau))

      const masada = p.durum === 'masada' || (tip === 'sokme' && p.durum === 'ihlal')
      if (masada) masadaSayi++

      s.yuzme += ((masada ? 1 : 0) - s.yuzme) * ustelKatsayi(dt, 0.35)
      let ox = 0
      let oy = 0
      if (!azHareket) {
        oy += Math.sin(zaman * 1.05 + i * 1.45) * yuzmeGenligi * s.yuzme
        const yas = zaman - s.sars
        if (yas < 0.72) {
          const genlik = boy * 0.013 * Math.exp(-yas / 0.17)
          ox += Math.sin(zaman * 74) * genlik
          oy += Math.cos(zaman * 86) * genlik * 0.65
        }
        if (p.titreme > 0) {
          const genlik = boy * 0.0045 * p.titreme
          ox += Math.sin(zaman * 98) * genlik
          oy += Math.cos(zaman * 112) * genlik * 0.7
        }
      }
      s.konum.set(s.raw.x + s.ofset.x + ox, s.raw.y + s.ofset.y + oy, s.raw.z + s.ofset.z)

      parca.nesne.position.set(
        parca.dinlenme.x + s.konum.x - parca.merkez.x,
        parca.dinlenme.y + s.konum.y - parca.merkez.y,
        parca.dinlenme.z + s.konum.z - parca.merkez.z,
      )
      hedefler.current[i]?.position.copy(s.konum)

      if (ileri && sonucVar && s.durum !== null && !tamam.includes(s.durum) && tamam.includes(p.durum)) {
        olay(i, p, zaman)
      }
      s.durum = p.durum
      if (p.durum === 'aktif') {
        aktif = i
        const a = adimlar?.[p.adim - 1]
        aktifDurum = tip === 'takma' && a?.yanlis ? 'yanlis' : a?.ihlal ? 'ihlal' : 'dogru'
      }
      if (yuvadaMi) yerinde++

      let renk = DURUM_RENGI[p.durum] ?? KAPLAMA_EMIS
      let yog = DURUM_YOGUNLUK[p.durum] ?? kaplamaVeri.temelEmisYog
      if (p.durum === 'aktif') {
        renk = aktifDurum === 'yanlis' ? KIRMIZI : aktifDurum === 'ihlal' ? TURUNCU : ZUMRUT
      }
      if (hover || secilmis) {
        if (p.durum === 'yanlis' || p.durum === 'ihlal') {
          yog += 0.28
        } else {
          renk = vurguRenk
          yog = Math.max(yog, hover ? 0.34 : 0.4)
        }
      }
      const kk = ustelKatsayi(dt, azHareket ? 0.04 : 0.11)
      s.emis.lerp(renk, kk)
      s.yog += (yog - s.yog) * kk
      const yas = zaman - s.flash.t0
      const parlama = yas < 1.3 ? 2.1 * Math.exp(-yas / 0.22) * Math.min(1, yas / 0.04) : 0
      CIKIS.copy(s.emis)
      if (parlama > 0.01) CIKIS.lerp(s.flash.renk, parlama / (parlama + s.yog + 0.05))
      const yogunluk = (s.yog + parlama) * (odakBaska ? 0.35 : 1)
      const hedefOpak = odakBaska ? 0.32 : 1
      parca.materyaller.forEach((m) => {
        if (m.userData.nisangahMi) {
          if (m.userData.bazEmis) m.emissive.copy(m.userData.bazEmis)
          m.emissiveIntensity = odakBaska ? 0.55 : 2.35
          m.opacity = hedefOpak
          return
        }
        if (m.userData.camMi) {
          m.emissive.copy(CIKIS)
          m.emissiveIntensity = yogunluk * 0.45
          if (!m.transparent || m.depthWrite) {
            m.transparent = true
            m.depthWrite = false
            m.needsUpdate = true
          }
          const camOpak = (m.userData.bazOpak ?? 0.24) * hedefOpak
          m.opacity += (camOpak - m.opacity) * kk
          return
        }
        m.emissive.copy(CIKIS)
        m.emissiveIntensity = yogunluk
        const seffafOlsun = hedefOpak < 0.99
        if (m.transparent !== seffafOlsun) {
          m.transparent = seffafOlsun
          m.depthWrite = !seffafOlsun
          m.needsUpdate = true
        }
        m.opacity += (hedefOpak - m.opacity) * kk
      })

      const d0 = i * 6
      if (patlatmaUygula) {
        eksenKonum.array[d0] = p.merkez[0]
        eksenKonum.array[d0 + 1] = p.merkez[1]
        eksenKonum.array[d0 + 2] = p.merkez[2]
        eksenKonum.array[d0 + 3] = s.konum.x
        eksenKonum.array[d0 + 4] = s.konum.y
        eksenKonum.array[d0 + 5] = s.konum.z
      } else {
        eksenKonum.array[d0] = eksenKonum.array[d0 + 3] = 0
        eksenKonum.array[d0 + 1] = eksenKonum.array[d0 + 4] = 0
        eksenKonum.array[d0 + 2] = eksenKonum.array[d0 + 5] = 0
      }

      if (yuvadaMi) {
        GECICI.set(s.konum.x, s.konum.y + parca.boyut.y * 0.5, s.konum.z)
        if (proje(GECICI)) tufekMinY = Math.min(tufekMinY, NOKTA.y)
        GECICI.set(s.konum.x, s.konum.y - parca.boyut.y * 0.5, s.konum.z)
        if (proje(GECICI)) tufekMaxY = Math.max(tufekMaxY, NOKTA.y)
      }

      let rozetGoster = false
      if (etiketModu === 'tumu') {
        rozetGoster = true
      } else if (etiketModu === 'hatalar') {
        rozetGoster = p.durum === 'yanlis' || p.durum === 'ihlal' || p.durum === 'aktif' || hover || secilmis
      } else if (etiketModu === 'akilli') {
        if (!sonucVar) {
          rozetGoster = patlatma > 0.16 || tezgahOnizleme || hover || secilmis
        } else if (aktif >= 0) {
          rozetGoster = p.durum === 'aktif' || p.durum === 'yanlis' || p.durum === 'ihlal' || hover || secilmis
        } else {
          rozetGoster = (tip === 'takma' ? yuvadaMi : true) || hover || secilmis
        }
      } else {
        rozetGoster = hover || secilmis
      }

      if (rozetGoster && kt) {
        const ustMu = s.konum.y >= model.tufekMerkez.y - boy * 0.015
        const anchorY = masada ? s.konum.y + parca.boyut.y * 0.42 : s.konum.y + (ustMu ? 0.35 : -0.35) * parca.boyut.y
        GECICI.set(s.konum.x, anchorY, s.konum.z)
        if (proje(GECICI)) {
          gorunenEtiketler.push({
            indeks: i,
            ax: NOKTA.x,
            ay: NOKTA.y,
            ustMu,
            serbest: masada || patlatma > 0.38,
            durum: p.durum,
            hover,
            secilmis,
          })
        }
      }
    })

    eksenKonum.needsUpdate = true
    if (eksenNesne.current) {
      eksenNesne.current.visible = patlatmaCizgiVar
      eksenNesne.current.material.opacity = MathUtils.clamp(patlatma * 0.55, 0, 0.45)
    }

    d.yerindeOran = yerinde / n
    d.aktifVar = aktif >= 0
    const yeniTepsi = masadaSayi > 0
    if (yeniTepsi !== d.tepsiGorunur) {
      d.tepsiGorunur = yeniTepsi
      setTepsiAcik(yeniTepsi)
    }

    if (kt) {
      if (tufekMinY === Infinity) {
        tufekMinY = yuk * 0.34
        tufekMaxY = yuk * 0.62
      }
      const yerlesimler = etiketYerlestir(gorunenEtiketler, {
        en,
        yuk,
        minAralik: 32,
        kenarSol: panelPay.sol + 30,
        kenarSag: en - panelPay.sag - 30,
        ustRayY: Math.max(panelPay.ust + 48, tufekMinY - 28),
        altRayY: Math.min(yuk - panelPay.alt - 42, tufekMaxY + 28),
        ustSinir: panelPay.ust + 40,
        altSinir: yuk - panelPay.alt - 30,
      })

      const etiketSmooth = ustelKatsayi(dt, azHareket ? 0.01 : 0.075)
      for (let i = 0; i < n; i++) {
        const rozet = kt.rozetler[i]
        const cizgiEl = kt.cizgiler[i]
        const noktaEl = kt.noktalar[i]
        const yer = yerlesimler.get(i)
        const s = d.parcalar[i]
        if (!yer) {
          goster(rozet, false)
          cizgiEl.style.display = 'none'
          noktaEl.style.display = 'none'
          s.lHazir = false
          continue
        }
        if (!s.lHazir) {
          s.lx = yer.lx
          s.ly = yer.ly
          s.lHazir = true
        } else {
          s.lx += (yer.lx - s.lx) * etiketSmooth
          s.ly += (yer.ly - s.ly) * etiketSmooth
        }
        const adimKaydi = adimMap[i]
        const metin = String(sonucVar && adimKaydi ? adimKaydi.sira : parcalarVeri[i].no)
        if (s.rozetMetin !== metin) {
          s.rozetMetin = metin
          rozet.textContent = metin
        }
        const hover = d.hover === i
        const secilmis = vurguluIndeks === i
        const sinifDurum =
          s.durum === 'aktif'
            ? aktifDurum === 'yanlis'
              ? 'yanlis'
              : aktifDurum === 'ihlal'
                ? 'ihlal'
                : 'aktif'
            : s.durum === 'yanlis'
              ? 'yanlis'
              : s.durum === 'ihlal'
                ? 'ihlal'
                : 'normal'
        const sinif = `sahne-rozet ${sinifDurum}${hover || secilmis ? ' secili' : ''}`
        if (s.rozetSinif !== sinif) {
          s.rozetSinif = sinif
          rozet.className = sinif
        }
        goster(rozet, true)
        konumla(rozet, s.lx, s.ly, hover || secilmis ? ' translate(-50%,-50%) scale(1.22)' : ' translate(-50%,-50%)')
        const hatRenk =
          sinifDurum === 'yanlis'
            ? '#ff4655'
            : sinifDurum === 'ihlal'
              ? '#ff922b'
              : sinifDurum === 'aktif'
                ? '#34d399'
                : temaVeri.vurgu
        const hatOpak = hover || secilmis || sinifDurum !== 'normal' ? 0.85 : 0.34
        cizgiGuncelle(cizgiEl, noktaEl, yer.ax, yer.ay, s.lx, s.ly, hatRenk, hatOpak)
      }

      if (d.hover >= 0) {
        const s = d.parcalar[d.hover]
        const parca = model.parcalar[d.hover]
        const pBilgi = parcalarVeri[d.hover]
        const ak = sonucVar ? adimMap[d.hover] : null
        const durumYazi =
          ak && tip === 'takma' && ak.yanlis
            ? ` · Yanlış: ${kucukHarf(yuvaAdi(parcalarVeri[ak.yuva].ad))}`
            : ak && ak.ihlal
              ? ' · Sıra ihlali'
              : ` · ${asamalarVeri[pBilgi.asama]}`
        const tamYazi = `#${String(pBilgi.no).padStart(2, '0')} ${pBilgi.ad}${durumYazi}`
        if (kt.ipucu.textContent !== tamYazi) kt.ipucu.textContent = tamYazi
        GECICI.set(s.konum.x, s.konum.y + parca.boyut.y * 0.5 + boy * 0.04, s.konum.z)
        const onde = proje(GECICI)
        goster(kt.ipucu, onde)
        if (onde) {
          const x = MathUtils.clamp(NOKTA.x, panelPay.sol + 96, en - panelPay.sag - 96)
          const y = MathUtils.clamp(NOKTA.y - 10, panelPay.ust + 34, yuk - panelPay.alt - 20)
          konumla(kt.ipucu, x, y, ' translate(-50%,-100%)')
        }
      } else {
        goster(kt.ipucu, false)
      }

      d.cezalar.forEach((c, sira) => {
        const oge = kt.cezalar[sira]
        const yas = zaman - c.t0
        if (yas > 2.2) {
          goster(oge, false)
          return
        }
        const cikis = azHareket ? 0 : easeOutCubic(Math.min(1, yas / 1.6)) * 44
        const sonuk = yas < 0.15 ? yas / 0.15 : MathUtils.clamp(1 - (yas - 0.9) / 1.3, 0, 1)
        const onde = proje(c.pos)
        goster(oge, onde)
        if (onde) {
          konumla(oge, NOKTA.x, NOKTA.y - cikis, ' translate(-50%,-100%)')
          oge.style.opacity = sonuk.toFixed(3)
        }
      })
    }

    d.halkalar.forEach((h, sira) => {
      const mesh = halkaMeshleri.current[sira]
      if (!mesh) return
      const yas = zaman - h.t0
      const omur = azHareket ? 0.5 : 0.85
      if (yas > omur) {
        mesh.visible = false
        return
      }
      const u = yas / omur
      mesh.visible = true
      mesh.position.copy(h.pos)
      ic.localToWorld(mesh.position)
      mesh.quaternion.copy(kamera.quaternion)
      mesh.scale.setScalar(h.r * (0.35 + 1.85 * easeOutCubic(u)))
      mesh.material.color.copy(h.renk)
      mesh.material.opacity = Math.pow(1 - u, 1.55) * 0.92
    })

    const okGorunur = aktif >= 0 && sonucVar && !!adimlar?.[poz[aktif].adim - 1]
    d.okNesne.visible = okGorunur
    if (okKoni.current) okKoni.current.visible = okGorunur
    if (hedefHalka.current) hedefHalka.current.visible = okGorunur
    if (basHalka.current) basHalka.current.visible = okGorunur

    if (okGorunur) {
      const adim = adimlar[poz[aktif].adim - 1]
      const { bas, son } = adimUclari(tip, adim, model.dinlenme, model.masa)
      const yayYuk = boy * (tip === 'takma' ? 0.14 : 0.11)
      const posAttr = d.okGeo.attributes.position
      const distAttr = d.okGeo.attributes.lineDistance
      let toplam = 0
      for (let k = 0; k < OK_NOKTA; k++) {
        const u = k / (OK_NOKTA - 1)
        const pt = yayNoktasi(bas, son, yayYuk, u)
        posAttr.array[k * 3] = pt[0]
        posAttr.array[k * 3 + 1] = pt[1]
        posAttr.array[k * 3 + 2] = pt[2]
        if (k > 0) {
          const dx = pt[0] - posAttr.array[(k - 1) * 3]
          const dy = pt[1] - posAttr.array[(k - 1) * 3 + 1]
          const dz = pt[2] - posAttr.array[(k - 1) * 3 + 2]
          toplam += Math.hypot(dx, dy, dz)
        }
        distAttr.array[k] = toplam
      }
      posAttr.needsUpdate = true
      distAttr.needsUpdate = true

      const okRenk = aktifDurum === 'yanlis' ? KIRMIZI : aktifDurum === 'ihlal' ? TURUNCU : ZUMRUT
      d.okMat.color.copy(okRenk).multiplyScalar(1.6)
      d.okMat.dashSize = boy * 0.022
      d.okMat.gapSize = boy * 0.014
      const pSon = yayNoktasi(bas, son, yayYuk, 1)
      const pOnce = yayNoktasi(bas, son, yayYuk, 0.92)
      GECICI.set(pSon[0] - pOnce[0], pSon[1] - pOnce[1], pSon[2] - pOnce[2]).normalize()
      if (okKoni.current) {
        okKoni.current.position.set(pSon[0], pSon[1], pSon[2])
        okKoni.current.quaternion.setFromUnitVectors(YUKARI, GECICI)
        okKoni.current.material.color.copy(okRenk).multiplyScalar(1.85)
      }
      const nabiz = azHareket ? 1 : 1 + Math.sin(zaman * 9) * 0.14
      if (hedefHalka.current) {
        hedefHalka.current.position.set(son[0], son[1], son[2])
        ic.localToWorld(hedefHalka.current.position)
        hedefHalka.current.quaternion.copy(kamera.quaternion)
        hedefHalka.current.scale.setScalar(boy * 0.044 * nabiz)
        hedefHalka.current.material.color.copy(okRenk).multiplyScalar(1.9)
      }
      if (basHalka.current) {
        basHalka.current.position.set(bas[0], bas[1], bas[2])
        ic.localToWorld(basHalka.current.position)
        basHalka.current.quaternion.copy(kamera.quaternion)
        basHalka.current.scale.setScalar(boy * 0.024)
        basHalka.current.material.color.copy(okRenk).multiplyScalar(1.3)
      }

      isaret.current.position.copy(d.parcalar[aktif].konum)
      ic.localToWorld(isaret.current.position)

      if (kt) {
        const tepe = yayNoktasi(bas, son, yayYuk, 0.5)
        GECICI2.set(tepe[0], tepe[1] + boy * 0.03, tepe[2])
        const onde = proje(GECICI2)
        goster(kt.aktifEtiket, onde)
        if (onde) {
          const metin =
            tip === 'takma'
              ? `#${adim.adim}  ${parcalarVeri[adim.parca].ad} → ${kucukHarf(yuvaAdi(parcalarVeri[adim.yuva].ad))}`
              : `#${adim.adim}  ${parcalarVeri[adim.yuva].ad} sökülüyor`
          if (kt.aktifEtiket.textContent !== metin) kt.aktifEtiket.textContent = metin
          kt.aktifEtiket.className = `sahne-aktif-etiket ${aktifDurum}`
          const x = MathUtils.clamp(NOKTA.x, panelPay.sol + 120, en - panelPay.sag - 120)
          const y = MathUtils.clamp(NOKTA.y, panelPay.ust + 36, yuk - panelPay.alt - 28)
          konumla(kt.aktifEtiket, x, y, ' translate(-50%,-100%)')
        }
      }
    } else if (kt) {
      goster(kt.aktifEtiket, false)
    }

    if (aktif !== d.aktif || aktifDurum !== d.aktifDurum) {
      d.aktif = aktif
      d.aktifDurum = aktifDurum
      setAktifBilgi({ idx: aktif, durum: aktifDurum })
    }
  })

  const boy = model.boy
  const izRengi = aktifBilgi.durum === 'yanlis' ? IZ_KIRMIZI : aktifBilgi.durum === 'ihlal' ? IZ_TURUNCU : IZ_RENGI

  return (
    <>
      <OrbitControls
        ref={kontrol}
        makeDefault
        enableDamping
        dampingFactor={0.075}
        enablePan
        panSpeed={0.5}
        rotateSpeed={0.72}
        zoomSpeed={0.9}
        minDistance={boy * 0.28}
        maxDistance={uzaklikReferans * 2.1}
        minPolarAngle={0.14}
        maxPolarAngle={Math.PI * 0.78}
        onStart={() => {
          d.surukleme = true
          d.kameraAktif = false
          d.sonDokunma = performance.now()
        }}
        onEnd={() => {
          d.surukleme = false
          d.sonDokunma = performance.now()
        }}
      />

      <Ortam model={model} tema={tema} tepsiGorunur={tepsiAcik} azHareket={azHareket} />

      <group position={[pivot.x, 0, pivot.z]}>
        <group ref={donusGrubu}>
          <group ref={icGrup} position={[-pivot.x, 0, -pivot.z]}>
            <primitive object={model.grup} />

            {parcalarVeri.map((p, i) => {
              const b = model.parcalar[i].boyut
              const alt = boy * 0.036
              return (
                <mesh
                  key={p.id}
                  ref={(m) => (hedefler.current[i] = m)}
                  visible={false}
                  onPointerOver={(e) => {
                    e.stopPropagation()
                    d.hover = i
                    document.body.style.cursor = 'pointer'
                  }}
                  onPointerOut={() => {
                    if (d.hover === i) d.hover = -1
                    document.body.style.cursor = ''
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation()
                    d.tikBasi = [e.clientX, e.clientY]
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation()
                    if (!d.tikBasi) return
                    const dx = e.clientX - d.tikBasi[0]
                    const dy = e.clientY - d.tikBasi[1]
                    d.tikBasi = null
                    if (Math.hypot(dx, dy) < 6) {
                      onParcaSec?.(odakParca === i ? null : i)
                    }
                  }}
                >
                  <boxGeometry args={[Math.max(b.x, alt), Math.max(b.y, alt), Math.max(b.z, alt)]} />
                  <meshBasicMaterial />
                </mesh>
              )
            })}

            <lineSegments ref={eksenNesne} geometry={d.eksenGeo} visible={false} frustumCulled={false}>
              <lineBasicMaterial color={temaVeri.vurgu} transparent opacity={0.35} depthWrite={false} toneMapped={false} />
            </lineSegments>

            <primitive object={d.okNesne} />

            <mesh ref={okKoni} visible={false} renderOrder={7}>
              <coneGeometry args={[boy * 0.012, boy * 0.036, 20]} />
              <meshBasicMaterial color="#34d399" toneMapped={false} depthTest={false} />
            </mesh>
          </group>
        </group>
      </group>

      <mesh ref={hedefHalka} visible={false} renderOrder={9}>
        <ringGeometry args={[0.78, 1, 48]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0.85} depthWrite={false} depthTest={false} toneMapped={false} />
      </mesh>
      <mesh ref={basHalka} visible={false} renderOrder={8}>
        <ringGeometry args={[0.7, 1, 32]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0.65} depthWrite={false} depthTest={false} toneMapped={false} />
      </mesh>

      {Array.from({ length: HALKA_SAYISI }, (_, i) => (
        <mesh key={i} ref={(m) => (halkaMeshleri.current[i] = m)} visible={false} renderOrder={10}>
          <ringGeometry args={[0.84, 1, 64]} />
          <meshBasicMaterial transparent depthWrite={false} depthTest={false} toneMapped={false} />
        </mesh>
      ))}

      <object3D ref={isaret} />
      {aktifBilgi.idx >= 0 && !azHareket && (
        <Trail
          key={`${aktifBilgi.idx}-${aktifBilgi.durum}`}
          target={isaret}
          width={boy * 0.085}
          length={4.2}
          decay={1}
          color={izRengi}
          attenuation={(t) => t * t}
        />
      )}

      {seciliMeshler
        .filter((m) => !m.material?.userData?.camMi && !m.material?.userData?.nisangahMi)
        .map((m) => (
          <Fragment key={m.uuid}>
            {createPortal(<Outlines color={temaVeri.vurgu} thickness={2.6} toneMapped={false} />, m)}
          </Fragment>
        ))}
    </>
  )
}
