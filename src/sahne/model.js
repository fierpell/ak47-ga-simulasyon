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

let onbellek = null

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
    alt.castShadow = true
    alt.receiveShadow = true
    if (!kopyalar.has(alt.material)) {
      const kopya = alt.material.clone()
      dokuyuIyilestir(kopya.map, anizotropi)
      dokuyuIyilestir(kopya.normalMap, anizotropi)
      dokuyuIyilestir(kopya.roughnessMap, anizotropi)
      dokuyuIyilestir(kopya.metalnessMap, anizotropi)
      if (kopya.normalScale) kopya.normalScale.set(1.18, 1.18)
      kopya.userData.bazRenk = kopya.color ? kopya.color.clone() : null
      kopya.userData.bazPuruz = kopya.roughness ?? 1
      kopya.userData.bazMetal = kopya.metalness ?? 0
      kopyalar.set(alt.material, kopya)
      liste.push(kopya)
    }
    alt.material = kopyalar.get(alt.material)
  })
  return liste
}

export function modeliHazirla(scene, maxAnizotropi = 8) {
  if (onbellek && onbellek.scene === scene) return onbellek

  const anizotropi = Math.min(8, Math.max(1, maxAnizotropi))
  scene.updateMatrixWorld(true)
  const grup = new Group()
  const parcalar = PARCALAR.map((p) => {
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
    ustY: tufekKutu.min.y - boy * 0.038,
    z: tufekMerkez.z,
    satirGenisligi: boy * 1.34,
    bosluk,
    satirAraligi: boy * 0.052,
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
  patlatmaKutu.expandByVector(new Vector3(boy * 0.24, boy * 0.22, boy * 0.14))

  onbellek = {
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
    yonler: PARCALAR.map((p) => YONLER[p.yon]),
    tufekMerkez,
  }
  return onbellek
}
