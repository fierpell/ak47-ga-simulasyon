import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal, useFrame, useThree } from '@react-three/fiber'
import { Line, OrbitControls, Outlines, Trail, useGLTF } from '@react-three/drei'
import { BufferAttribute, BufferGeometry, Color, MathUtils, Vector3 } from 'three'
import { PARCALAR, SABITLER } from '../data/parcalar.js'
import { modeliHazirla } from '../sahne/model.js'
import { acilisPozu, adimUclari, easeOutCubic, pozlariHesapla, ustelKatsayi } from '../sahne/poz.js'
import { kameraYerlesimi } from '../sahne/kamera.js'
import { PIRINC, cezaIcerigi, goster, katmanKur, konumla } from '../sahne/etiketler.js'
import Ortam from '../sahne/Ortam.jsx'

export const MODEL_YOLU = '/models/ak47.glb'

const ZUMRUT = new Color('#10b981')
const KIRMIZI = new Color('#e5484d')
const TURUNCU = new Color('#ff7a1a')
const SIYAH = new Color(0, 0, 0)
const BAKIR = new Color(PIRINC)
const IZ_RENGI = new Color('#10b981').multiplyScalar(2.4)
const DURUM_RENGI = { aktif: ZUMRUT, yanlis: KIRMIZI, ihlal: TURUNCU }
const DURUM_YOGUNLUK = { aktif: 0.45, yanlis: 0.55, ihlal: 0.55 }
const ROZET_RENGI = { yanlis: ['#e5484d', '#fff1f1'], ihlal: ['#ff7a1a', '#1d0d00'] }
const TAMAMLANDI = { takma: ['yerinde', 'yanlis', 'ihlal'], sokme: ['masada', 'ihlal'] }
const HALKA_SAYISI = 5
const CEZA_SAYISI = 4
const ACILIS_GECIKMESI = 0.35
const ACILIS_SURESI = 1.5
const BOSTA_MS = 5000
const ROZET_YUKSEKLIGI = 0.05

const ONC = new Vector3()
const GECICI = new Vector3()
const NOKTA = new Vector3()
const CIKIS = new Color()
const YATAY = new Vector3(1, 0, 0)

const sar = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2))

function cezaSatirlari(adim, tip) {
  const satirlar = []
  if (tip === 'takma' && adim.yanlis) satirlar.push({ metin: `+${SABITLER.YANLIS_YUVA} sn yanlış yuva`, renk: '#ff8a8e' })
  if (adim.ihlal) satirlar.push({ metin: `+${SABITLER.SIRA_IHLALI} sn sıra ihlali`, renk: '#ffa14d' })
  return satirlar
}

function durumKur(model) {
  const n = PARCALAR.length
  const cizgiKonum = new BufferAttribute(new Float32Array(n * 6), 3)
  const cizgiRenk = new BufferAttribute(new Float32Array(n * 6), 3)
  const cizgiGeo = new BufferGeometry()
  cizgiGeo.setAttribute('position', cizgiKonum)
  cizgiGeo.setAttribute('color', cizgiRenk)
  const noktaKonum = new BufferAttribute(new Float32Array(n * 3), 3)
  const noktaRenk = new BufferAttribute(new Float32Array(n * 3), 3)
  const noktaGeo = new BufferGeometry()
  noktaGeo.setAttribute('position', noktaKonum)
  noktaGeo.setAttribute('color', noktaRenk)
  return {
    katman: null,
    tip: undefined,
    adimlar: undefined,
    ilerleme: 0,
    acilisBasi: 0,
    acilisAktif: false,
    hover: -1,
    aktif: -1,
    donus: 0,
    sallanma: 0,
    birlesik: 1,
    yerindeOran: 1,
    aktifVar: false,
    sonDokunma: -Infinity,
    surukleme: false,
    halkaSira: 0,
    cezaSira: 0,
    cizgiGeo,
    noktaGeo,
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
      cizgi: 0,
      rozetMetin: '',
      rozetDurum: '',
    })),
    halkalar: Array.from({ length: HALKA_SAYISI }, () => ({ t0: -100, pos: new Vector3(), renk: new Color(), r: 1 })),
    cezalar: Array.from({ length: CEZA_SAYISI }, () => ({ t0: -100, pos: new Vector3() })),
  }
}

export default function TufekModeli({ tip, adimlar, ilerleme, secili = null, azHareket = false, katman }) {
  const { scene } = useGLTF(MODEL_YOLU)
  const model = useMemo(() => modeliHazirla(scene), [scene])
  const d = useMemo(() => durumKur(model), [model])
  const { camera, size } = useThree()
  const [aktifIdx, setAktifIdx] = useState(-1)

  const kontrol = useRef()
  const donusGrubu = useRef()
  const icGrup = useRef()
  const hedefler = useRef([])
  const halkaMeshleri = useRef([])
  const isaret = useRef()
  const okGrubu = useRef()
  const cizgiGrubu = useRef()
  const cizgi = useRef()
  const koni = useRef()
  const cizgiNesne = useRef()
  const noktaNesne = useRef()
  const sonEnBoy = useRef(0)

  const adimNo = useMemo(() => {
    const dizi = PARCALAR.map(() => null)
    adimlar?.forEach((a, k) => {
      dizi[a.parca] = k + 1
    })
    return dizi
  }, [adimlar])

  const yerlesim = useMemo(
    () => kameraYerlesimi(model.sinir, camera.fov, size.width / size.height),
    [model, camera, size.width, size.height],
  )
  const yuzmeGenligi = (model.sinir.max.y - model.sinir.min.y) * 0.015
  const pivot = model.tufekMerkez

  useEffect(() => {
    const enBoy = size.width / size.height
    if (sonEnBoy.current && Math.abs(enBoy / sonEnBoy.current - 1) < 0.1) return
    sonEnBoy.current = enBoy
    camera.position.copy(yerlesim.konum)
    camera.near = yerlesim.uzaklik / 100
    camera.far = yerlesim.uzaklik * 20
    camera.updateProjectionMatrix()
    camera.layers.enable(1)
    kontrol.current.target.copy(yerlesim.merkez)
    kontrol.current.update()
  }, [yerlesim, camera, size.width, size.height])

  useEffect(() => {
    const kok = katman.current
    if (!kok) return undefined
    const kur = katmanKur(kok, PARCALAR)
    d.katman = kur
    return () => {
      kur.temizle()
      d.katman = null
    }
  }, [katman, d])

  useEffect(() => {
    ;[cizgiNesne.current, noktaNesne.current, ...halkaMeshleri.current].forEach((o) => o?.layers.set(1))
    okGrubu.current.traverse((o) => o.layers.set(1))
  }, [])

  useEffect(
    () => () => {
      d.cizgiGeo.dispose()
      d.noktaGeo.dispose()
    },
    [d],
  )

  const seciliMeshler = useMemo(() => (secili === null || secili === undefined ? [] : model.parcalar[secili]?.meshler ?? []), [secili, model])

  const olay = (i, p, zaman) => {
    const adim = adimlar[p.adim - 1]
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
    halka.renk.copy(renk).multiplyScalar(2.2)
    halka.r = MathUtils.clamp(Math.max(yuva.boyut.x, yuva.boyut.y) * 0.4, model.boy * 0.04, model.boy * 0.11)
    if (tip === 'takma' && adim.yanlis && !azHareket) s.sars = zaman
    const satirlar = cezaSatirlari(adim, tip)
    if (satirlar.length && d.katman) {
      const sira = d.cezaSira++ % CEZA_SAYISI
      const ceza = d.cezalar[sira]
      ceza.t0 = zaman
      ceza.pos.set(merkez[0], merkez[1] + yuva.boyut.y / 2 + model.boy * 0.03, merkez[2])
      cezaIcerigi(d.katman.cezalar[sira], satirlar)
    }
  }

  useFrame((state, delta) => {
    const kt = d.katman
    const dt = Math.min(delta, 0.05)
    const zaman = state.clock.elapsedTime
    const il = ilerleme.current
    const n = PARCALAR.length
    const boy = model.boy
    const ic = icGrup.current
    const kamera = state.camera
    const { width: en, height: yuk } = state.size

    const sekmeDegisti = d.tip !== tip
    const adimDegisti = sekmeDegisti || d.adimlar !== adimlar
    if (sekmeDegisti) {
      d.acilisBasi = zaman
      d.acilisAktif = tip === 'takma'
    }
    if (adimlar?.length) d.acilisAktif = false
    const fark = il - d.ilerleme
    const zipla = adimDegisti || Math.abs(fark) > 0.45
    const ileri = !adimDegisti && fark > 0 && fark <= 1.1
    d.tip = tip
    d.adimlar = adimlar
    d.ilerleme = il
    const tau = azHareket ? 0.04 : 0.1
    const acilisT = d.acilisAktif
      ? MathUtils.clamp(
          (zaman - d.acilisBasi - (azHareket ? 0 : ACILIS_GECIKMESI)) / (azHareket ? 0.3 : ACILIS_SURESI),
          0,
          1,
        )
      : 1

    const bosta = performance.now() - d.sonDokunma > BOSTA_MS && !d.surukleme
    d.birlesik += (d.yerindeOran ** 3 - d.birlesik) * ustelKatsayi(dt, 0.4)
    if (azHareket) {
      d.donus = 0
      d.sallanma = 0
    } else if (bosta) {
      d.donus += dt * 0.3 * d.birlesik * (d.aktifVar ? 0.3 : 1)
      d.donus -= sar(d.donus) * (1 - d.birlesik) * Math.min(1, dt * 3)
      d.sallanma += dt * 0.25
    }
    donusGrubu.current.rotation.y =
      sar(d.donus) * d.birlesik + Math.sin(d.sallanma) * 0.22 * (1 - d.birlesik)
    donusGrubu.current.updateMatrixWorld(true)
    kamera.updateMatrixWorld()

    const proje = (v) => {
      NOKTA.copy(v).applyMatrix4(ic.matrixWorld).project(kamera)
      NOKTA.x = (NOKTA.x * 0.5 + 0.5) * en
      NOKTA.y = (-NOKTA.y * 0.5 + 0.5) * yuk
      return NOKTA.z < 1
    }

    const poz = pozlariHesapla({
      tip,
      adimlar,
      ilerleme: il,
      dinlenme: model.dinlenme,
      masa: model.masa,
      yonler: model.yonler,
      boy,
    })
    const tamam = TAMAMLANDI[tip]
    const cizgiKonum = d.cizgiGeo.attributes.position
    const cizgiRenk = d.cizgiGeo.attributes.color
    const noktaKonum = d.noktaGeo.attributes.position
    const noktaRenk = d.noktaGeo.attributes.color
    let aktif = -1
    let yerinde = 0

    poz.forEach((p, i) => {
      const s = d.parcalar[i]
      const parca = model.parcalar[i]
      const hover = d.hover === i
      const secilmis = secili === i
      let merkez = p.merkez
      if (tip === 'takma' && p.durum === 'masada' && acilisT < 1) {
        merkez = acilisPozu(model.dinlenme[i], model.masa[i], acilisT, i, n)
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

      s.yuzme += ((p.durum === 'masada' ? 1 : 0) - s.yuzme) * ustelKatsayi(dt, 0.4)
      let ox = 0
      let oy = 0
      if (!azHareket) {
        oy += Math.sin(zaman * 0.9 + i * 1.7) * yuzmeGenligi * s.yuzme
        const yas = zaman - s.sars
        if (yas < 0.7) {
          const genlik = boy * 0.012 * Math.exp(-yas / 0.18)
          ox += Math.sin(zaman * 70) * genlik
          oy += Math.cos(zaman * 83) * genlik * 0.6
        }
        if (p.titreme > 0) {
          const genlik = boy * 0.004 * p.titreme
          ox += Math.sin(zaman * 95) * genlik
          oy += Math.cos(zaman * 110) * genlik * 0.7
        }
      }
      s.konum.set(s.raw.x + s.ofset.x + ox, s.raw.y + s.ofset.y + oy, s.raw.z + s.ofset.z)

      parca.nesne.position.set(
        parca.dinlenme.x + s.konum.x - parca.merkez.x,
        parca.dinlenme.y + s.konum.y - parca.merkez.y,
        parca.dinlenme.z + s.konum.z - parca.merkez.z,
      )
      hedefler.current[i]?.position.copy(s.konum)

      if (ileri && s.durum !== null && !tamam.includes(s.durum) && tamam.includes(p.durum)) olay(i, p, zaman)
      s.durum = p.durum
      if (p.durum === 'aktif') aktif = i
      if (p.durum === 'yerinde') yerinde++

      let renk = DURUM_RENGI[p.durum] ?? SIYAH
      let yog = DURUM_YOGUNLUK[p.durum] ?? 0
      if (hover || secilmis) {
        if (yog === 0) {
          renk = ZUMRUT
          yog = hover ? 0.4 : 0.35
        } else {
          yog += 0.3
        }
      }
      const kk = ustelKatsayi(dt, azHareket ? 0.05 : 0.12)
      s.emis.lerp(renk, kk)
      s.yog += (yog - s.yog) * kk
      const yas = zaman - s.flash.t0
      const parlama = yas < 1.5 ? 2.6 * Math.exp(-yas / 0.25) * Math.min(1, yas / 0.05) : 0
      CIKIS.copy(s.emis)
      if (parlama > 0.01) CIKIS.lerp(s.flash.renk, parlama / (parlama + s.yog + 0.05))
      const yogunluk = s.yog + parlama
      parca.materyaller.forEach((m) => {
        m.emissive.copy(CIKIS)
        m.emissiveIntensity = yogunluk
      })

      const dagin = p.durum === 'masada' || (tip === 'sokme' && p.durum === 'ihlal')
      s.cizgi += ((dagin ? 1 : 0) - s.cizgi) * ustelKatsayi(dt, 0.15)
      const yari = parca.boyut.y / 2
      const ustY = s.konum.y + yari
      const rozetY = ustY + boy * ROZET_YUKSEKLIGI
      const w = s.cizgi > 0.02 ? s.cizgi * 0.85 : 0
      const d0 = i * 6
      cizgiKonum.array[d0] = s.konum.x
      cizgiKonum.array[d0 + 1] = ustY
      cizgiKonum.array[d0 + 2] = s.konum.z
      cizgiKonum.array[d0 + 3] = s.konum.x
      cizgiKonum.array[d0 + 4] = w > 0 ? rozetY : ustY
      cizgiKonum.array[d0 + 5] = s.konum.z
      cizgiRenk.array[d0] = cizgiRenk.array[d0 + 3] = BAKIR.r * w
      cizgiRenk.array[d0 + 1] = cizgiRenk.array[d0 + 4] = BAKIR.g * w
      cizgiRenk.array[d0 + 2] = cizgiRenk.array[d0 + 5] = BAKIR.b * w
      const d1 = i * 3
      noktaKonum.array[d1] = s.konum.x
      noktaKonum.array[d1 + 1] = ustY
      noktaKonum.array[d1 + 2] = s.konum.z
      noktaRenk.array[d1] = BAKIR.r * w
      noktaRenk.array[d1 + 1] = BAKIR.g * w
      noktaRenk.array[d1 + 2] = BAKIR.b * w

      const rozet = kt?.rozetler[i]
      if (rozet) {
        const gorunur = tip === 'takma' || p.durum !== 'yerinde' || hover || secilmis
        const metin = String(adimNo[i] ?? PARCALAR[i].no)
        if (s.rozetMetin !== metin) {
          s.rozetMetin = metin
          rozet.textContent = metin
        }
        const anahtar = p.durum === 'yanlis' || p.durum === 'ihlal' ? p.durum : 'normal'
        if (s.rozetDurum !== anahtar) {
          s.rozetDurum = anahtar
          const [zemin, yazi] = ROZET_RENGI[anahtar] ?? [PIRINC, '#1a1405']
          rozet.style.background = zemin
          rozet.style.color = yazi
        }
        if (gorunur) {
          GECICI.set(s.konum.x, rozetY, s.konum.z)
          const onde = proje(GECICI)
          goster(rozet, onde)
          if (onde) {
            const buyuk = hover || secilmis ? ' scale(1.25)' : ''
            konumla(rozet, NOKTA.x, NOKTA.y, buyuk)
            rozet.style.opacity = p.durum === 'yerinde' ? '0.9' : '1'
          }
        } else {
          goster(rozet, false)
        }
      }
    })

    cizgiKonum.needsUpdate = true
    cizgiRenk.needsUpdate = true
    noktaKonum.needsUpdate = true
    noktaRenk.needsUpdate = true

    d.yerindeOran = yerinde / n
    d.aktifVar = aktif >= 0

    if (kt) {
      if (d.hover >= 0) {
        const s = d.parcalar[d.hover]
        const parca = model.parcalar[d.hover]
        const ad = PARCALAR[d.hover].ad
        if (kt.ipucu.textContent !== ad) kt.ipucu.textContent = ad
        GECICI.set(s.konum.x, s.konum.y + parca.boyut.y / 2 + boy * (ROZET_YUKSEKLIGI + 0.03), s.konum.z)
        const onde = proje(GECICI)
        goster(kt.ipucu, onde)
        if (onde) konumla(kt.ipucu, NOKTA.x, NOKTA.y, ' translate(-50%,-100%)')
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
        const cikis = azHareket ? 0 : easeOutCubic(Math.min(1, yas / 1.6)) * 46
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
      const omur = azHareket ? 0.5 : 0.9
      if (yas > omur) {
        mesh.visible = false
        return
      }
      const u = yas / omur
      mesh.visible = true
      mesh.position.copy(h.pos)
      ic.localToWorld(mesh.position)
      mesh.quaternion.copy(kamera.quaternion)
      mesh.scale.setScalar(h.r * (0.35 + 1.8 * easeOutCubic(u)))
      mesh.material.color.copy(h.renk)
      mesh.material.opacity = Math.pow(1 - u, 1.6) * 0.95
    })

    const ok = okGrubu.current
    ok.visible = aktif >= 0
    if (aktif >= 0) {
      const adim = adimlar[poz[aktif].adim - 1]
      const { bas, son } = adimUclari(tip, adim, model.dinlenme, model.masa)
      ok.position.set(bas[0], bas[1], bas[2])
      GECICI.set(son[0] - bas[0], son[1] - bas[1], son[2] - bas[2])
      const uzunluk = Math.max(GECICI.length(), 1e-6)
      ok.quaternion.setFromUnitVectors(YATAY, GECICI.divideScalar(uzunluk))
      cizgiGrubu.current.scale.x = uzunluk
      koni.current.position.x = uzunluk
      const m = cizgi.current?.material
      if (m) {
        const dash = boy * 0.03
        m.dashSize = dash / uzunluk
        m.gapSize = (dash * 0.7) / uzunluk
        if (!azHareket) m.dashOffset -= (dt * boy * 0.12) / uzunluk
      }
      isaret.current.position.copy(d.parcalar[aktif].konum)
      ic.localToWorld(isaret.current.position)
    }
    if (aktif !== d.aktif) {
      d.aktif = aktif
      setAktifIdx(aktif)
    }
  })

  const boy = model.boy

  return (
    <>
      <OrbitControls
        ref={kontrol}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        rotateSpeed={0.7}
        minDistance={yerlesim.uzaklik * 0.3}
        maxDistance={yerlesim.uzaklik * 1.6}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 - 0.04}
        onStart={() => {
          d.surukleme = true
          d.sonDokunma = performance.now()
        }}
        onEnd={() => {
          d.surukleme = false
          d.sonDokunma = performance.now()
        }}
      />
      <Ortam model={model} />

      <group position={[pivot.x, 0, pivot.z]}>
        <group ref={donusGrubu}>
          <group ref={icGrup} position={[-pivot.x, 0, -pivot.z]}>
            <primitive object={model.grup} />

            {PARCALAR.map((p, i) => {
              const b = model.parcalar[i].boyut
              const alt = boy * 0.035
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
                >
                  <boxGeometry args={[Math.max(b.x, alt), Math.max(b.y, alt), Math.max(b.z, alt)]} />
                  <meshBasicMaterial />
                </mesh>
              )
            })}

            <lineSegments ref={cizgiNesne} geometry={d.cizgiGeo} frustumCulled={false}>
              <lineBasicMaterial vertexColors toneMapped={false} />
            </lineSegments>
            <points ref={noktaNesne} geometry={d.noktaGeo} frustumCulled={false}>
              <pointsMaterial vertexColors size={4} sizeAttenuation={false} toneMapped={false} />
            </points>

            <group ref={okGrubu} visible={false}>
              <group ref={cizgiGrubu}>
                <Line
                  ref={cizgi}
                  points={[
                    [0, 0, 0],
                    [1, 0, 0],
                  ]}
                  color="#34d399"
                  lineWidth={2}
                  dashed
                  dashSize={0.05}
                  gapSize={0.04}
                  toneMapped={false}
                  depthTest={false}
                />
              </group>
              <mesh ref={koni} rotation={[0, 0, -Math.PI / 2]} renderOrder={5}>
                <coneGeometry args={[boy * 0.011, boy * 0.032, 20]} />
                <meshBasicMaterial color="#34d399" toneMapped={false} depthTest={false} />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      {Array.from({ length: HALKA_SAYISI }, (_, i) => (
        <mesh key={i} ref={(m) => (halkaMeshleri.current[i] = m)} visible={false} renderOrder={10}>
          <ringGeometry args={[0.84, 1, 64]} />
          <meshBasicMaterial transparent depthWrite={false} depthTest={false} toneMapped={false} />
        </mesh>
      ))}

      <object3D ref={isaret} />
      {aktifIdx >= 0 && !azHareket && (
        <Trail key={aktifIdx} target={isaret} width={boy * 0.1} length={4} decay={1} color={IZ_RENGI} attenuation={(t) => t * t} />
      )}

      {seciliMeshler.map((m) => (
        <Fragment key={m.uuid}>
          {createPortal(<Outlines color="#10b981" thickness={3} toneMapped={false} />, m)}
        </Fragment>
      ))}
    </>
  )
}
