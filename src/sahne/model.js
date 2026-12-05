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

function materyalleriAyir(nesne) {
  const kopyalar = new Map()
  const liste = []
  nesne.traverse((alt) => {
    if (!alt.isMesh) return
    if (!kopyalar.has(alt.material)) {
      const kopya = alt.material.clone()
      kopyalar.set(alt.material, kopya)
      liste.push(kopya)
    }
    alt.material = kopyalar.get(alt.material)
  })
  return liste
}

export function modeliHazirla(scene) {
  if (onbellek && onbellek.scene === scene) return onbellek

  scene.updateMatrixWorld(true)
  const grup = new Group()
  const parcalar = PARCALAR.map((p) => {
    const nesne = scene.getObjectByName(p.id)
    grup.attach(nesne)
    const meshler = []
    nesne.traverse((alt) => alt.isMesh && meshler.push(alt))
    return { nesne, meshler, materyaller: materyalleriAyir(nesne) }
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
  const boy = tufekKutu.getSize(new Vector3()).x
  const bosluk = boy * 0.02
  const masa = masaKonumlari({
    boyutlar: parcalar.map((p) => [p.boyut.x, p.boyut.y, p.boyut.z]),
    merkezX: tufekMerkez.x,
    ustY: tufekKutu.min.y - boy * 0.03,
    z: tufekMerkez.z,
    satirGenisligi: boy * 1.2,
    bosluk,
    satirAraligi: boy * 0.07,
  })

  const sinir = tufekKutu.clone()
  masa.forEach((m, i) => {
    const yarim = new Vector3(parcalar[i].boyut.x, parcalar[i].boyut.y, parcalar[i].boyut.z).multiplyScalar(0.5)
    sinir.expandByPoint(new Vector3(m[0], m[1], m[2]).sub(yarim))
    sinir.expandByPoint(new Vector3(m[0], m[1], m[2]).add(yarim))
  })

  onbellek = {
    scene,
    grup,
    parcalar,
    boy,
    bosluk,
    sinir,
    masa,
    masaAlt: sinir.min.y,
    zemin: sinir.min.y - boy * 0.03,
    dinlenme: parcalar.map((p) => [p.merkez.x, p.merkez.y, p.merkez.z]),
    yonler: PARCALAR.map((p) => YONLER[p.yon]),
    tufekMerkez,
  }
  return onbellek
}
