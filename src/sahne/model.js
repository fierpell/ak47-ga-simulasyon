import { Box3, Group, Vector3 } from 'three'
import { PARCALAR } from '../data/parcalar.js'
import { masaKonumlari } from './masa.js'

const YONLER = {
  ön: [1, 0, 0],
  arka: [-1, 0, 0],
  üst: [0, 1, 0],
  alt: [0, -1, 0],
  yan: [0, 0, 1],
}

const onbellek = new WeakMap()

function dokuyuIyilestir(doku, anizotropi) {
  if (!doku) return
  if (doku.anisotropy < anizotropi) {
    doku.anisotropy = anizotropi
    doku.needsUpdate = true
  }
}

function materyalleriAyir(nesne, anizotropi) {
  const kopyalar = new Map()
  const liste = []
  nesne.traverse((alt) => {
    if (!alt.isMesh) return
    const matAd = alt.material?.name || ''
    const camMi = matAd === 'm249_optic_glass' || matAd === 'estoc_mag_glass'
    const nisangahMi = matAd === 'm249_reticle'
    alt.castShadow = matAd !== 'm249_optic_glass' && !nisangahMi
    alt.receiveShadow = matAd !== 'm249_optic_glass' && !nisangahMi
    if (!kopyalar.has(alt.material)) {
      const kopya = alt.material.clone()
      dokuyuIyilestir(kopya.map, anizotropi)
      dokuyuIyilestir(kopya.normalMap, anizotropi)
      dokuyuIyilestir(kopya.roughnessMap, anizotropi)
      dokuyuIyilestir(kopya.metalnessMap, anizotropi)
      dokuyuIyilestir(kopya.aoMap, anizotropi)
      if (kopya.normalScale) kopya.normalScale.set(1.15, 1.15)
      kopya.userData.camMi = camMi
      kopya.userData.nisangahMi = nisangahMi
      kopya.userData.bazOpak = kopya.opacity ?? 1
      kopya.userData.bazRenk = kopya.color ? kopya.color.clone() : null
      kopya.userData.bazEmis = kopya.emissive ? kopya.emissive.clone() : null
      kopya.userData.bazPuruz = kopya.roughness ?? 1
      kopya.userData.bazMetal = kopya.metalness ?? 0
      if (camMi) {
        kopya.transparent = true
        kopya.depthWrite = false
        kopya.envMapIntensity = 2.4
      }
      if (nisangahMi) {
        kopya.toneMapped = false
        kopya.emissiveIntensity = 2.4
      }
      kopyalar.set(alt.material, kopya)
      liste.push(kopya)
    }
    alt.material = kopyalar.get(alt.material)
  })
  return liste
}

export function modeliHazirla(scene, maxAnizotropi = 16, parcalarVeri = PARCALAR, masaSatir = 1.52) {
  if (onbellek.has(scene)) return onbellek.get(scene)

  const anizotropi = Math.min(16, Math.max(1, maxAnizotropi))
  scene.updateMatrixWorld(true)
  const grup = new Group()
  const parcalar = parcalarVeri.map((p) => {
    const nesne = scene.getObjectByName(p.id)
    grup.attach(nesne)
    const meshler = []
    nesne.traverse((alt) => alt.isMesh && meshler.push(alt))
    return { nesne, meshler, materyaller: materyalleriAyir(nesne, anizotropi) }
  })
  grup.updateMatrixWorld(true)

  const tufekKutu = new Box3()
  parcalar.forEach((p) => {
    const kutu = new Box3().setFromObject(p.nesne)
    p.merkez = kutu.getCenter(new Vector3())
    p.boyut = kutu.getSize(new Vector3())
    p.dinlenme = p.nesne.position.clone()
    tufekKutu.union(kutu)
  })

  const tufekMerkez = tufekKutu.getCenter(new Vector3())
  const tufekBoyut = tufekKutu.getSize(new Vector3())
  const boy = tufekBoyut.x
  const bosluk = boy * 0.022
  const masa = masaKonumlari({
    boyutlar: parcalar.map((p) => [p.boyut.x, p.boyut.y, p.boyut.z]),
    merkezX: tufekMerkez.x,
    ustY: tufekKutu.min.y - boy * 0.036,
    z: tufekMerkez.z,
    satirGenisligi: boy * masaSatir,
    bosluk,
    satirAraligi: boy * 0.048,
  })

  const masaKutu = new Box3()
  const sinir = tufekKutu.clone()
  masa.forEach((m, i) => {
    const yarim = new Vector3(parcalar[i].boyut.x, parcalar[i].boyut.y, parcalar[i].boyut.z).multiplyScalar(0.5)
    const alt = new Vector3(m[0], m[1], m[2]).sub(yarim)
    const ust = new Vector3(m[0], m[1], m[2]).add(yarim)
    masaKutu.expandByPoint(alt)
    masaKutu.expandByPoint(ust)
    sinir.expandByPoint(alt)
    sinir.expandByPoint(ust)
  })

  const patlatmaKutu = tufekKutu.clone()
  patlatmaKutu.expandByVector(new Vector3(boy * 0.36, boy * 0.28, boy * 0.18))

  const hazir = {
    scene,
    grup,
    parcalar,
    boy,
    bosluk,
    tufekKutu,
    tufekBoyut,
    patlatmaKutu,
    masaKutu,
    sinir,
    masa,
    masaAlt: sinir.min.y,
    zemin: sinir.min.y - boy * 0.032,
    vitrinZemin: tufekKutu.min.y - boy * 0.095,
    dinlenme: parcalar.map((p) => [p.merkez.x, p.merkez.y, p.merkez.z]),
    yonler: parcalarVeri.map((p) => YONLER[p.yon]),
    tufekMerkez,
  }
  onbellek.set(scene, hazir)
  return hazir
}
