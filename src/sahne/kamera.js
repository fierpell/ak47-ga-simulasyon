import { Box3, Vector3 } from 'three'

export const KAMERA_YATAY = 0.22
export const KAMERA_DIKEY = 0.08

export const KAMERA_ACILARI = [
  { id: 'oto', etiket: 'Oto' },
  { id: 'vitrin', etiket: 'Vitrin' },
  { id: 'tezgah', etiket: 'Tezgâh' },
  { id: 'mekanizma', etiket: 'Mekanizma' },
  { id: 'namlu', etiket: 'Namlu' },
  { id: 'ust', etiket: 'Üst' },
]

export const ACI_AYARLARI = {
  vitrin: { yatay: 0.22, dikey: 0.08, dolgu: 1.07 },
  tezgah: { yatay: 0.22, dikey: 0.18, dolgu: 1.07 },
  mekanizma: { yatay: 0.38, dikey: 0.16, dolgu: 1.18 },
  namlu: { yatay: -0.28, dikey: 0.12, dolgu: 1.14 },
  ust: { yatay: 0.04, dikey: 1.18, dolgu: 1.12 },
}

export function kameraYerlesimi(sinir, fov, enBoy, secenekler = {}) {
  const {
    yatay = KAMERA_YATAY,
    dikey = KAMERA_DIKEY,
    dolgu = 1.08,
    solOran = 0,
    sagOran = 0,
    ustOran = 0,
    altOran = 0,
  } = secenekler

  const hamMerkez = sinir.getCenter(new Vector3())
  const yon = new Vector3(
    Math.sin(yatay) * Math.cos(dikey),
    Math.sin(dikey),
    Math.cos(yatay) * Math.cos(dikey),
  ).normalize()
  const dunyaYukari = Math.abs(yon.y) > 0.98 ? new Vector3(0, 0, -1) : new Vector3(0, 1, 0)
  const sag = dunyaYukari.clone().cross(yon).normalize()
  const yukari = yon.clone().cross(sag).normalize()
  const tanYari = Math.tan((fov * Math.PI) / 360)

  const acikX = Math.max(0.36, 1 - solOran - sagOran)
  const acikY = Math.max(0.36, 1 - ustOran - altOran)

  let uzaklik = 0
  for (let i = 0; i < 8; i++) {
    const kose = new Vector3(
      i & 1 ? sinir.max.x : sinir.min.x,
      i & 2 ? sinir.max.y : sinir.min.y,
      i & 4 ? sinir.max.z : sinir.min.z,
    ).sub(hamMerkez)
    const derinlik = kose.dot(yon)
    const gerY = Math.abs(kose.dot(yukari)) / (tanYari * acikY)
    const gerX = Math.abs(kose.dot(sag)) / (tanYari * enBoy * acikX)
    uzaklik = Math.max(uzaklik, derinlik + Math.max(gerY, gerX))
  }
  uzaklik *= dolgu

  const ekranYuk = 2 * uzaklik * tanYari
  const ekranEn = ekranYuk * enBoy
  const kaydirX = ((sagOran - solOran) / 2) * ekranEn
  const kaydirY = ((ustOran - altOran) / 2) * ekranYuk

  const merkez = hamMerkez
    .clone()
    .addScaledVector(sag, kaydirX)
    .addScaledVector(yukari, kaydirY)

  return {
    merkez,
    hamMerkez,
    uzaklik,
    konum: merkez.clone().addScaledVector(yon, uzaklik),
  }
}

export function aciKutusu(model, aci, patlatma = 0, patlatmaPay = null) {
  if (aci === 'tezgah') return model.sinir
  if (aci === 'mekanizma') {
    const k = model.tufekKutu
    const b = model.boy
    return new Box3(
      new Vector3(k.min.x + b * 0.2, k.min.y - b * 0.02, k.min.z - b * 0.04),
      new Vector3(k.min.x + b * 0.62, k.max.y + b * 0.04, k.max.z + b * 0.04),
    )
  }
  if (aci === 'namlu') {
    const k = model.tufekKutu
    const b = model.boy
    return new Box3(
      new Vector3(k.min.x + b * 0.5, k.min.y + b * 0.06, k.min.z - b * 0.04),
      new Vector3(k.max.x + b * 0.02, k.max.y + b * 0.05, k.max.z + b * 0.04),
    )
  }
  if (patlatma > 0.02) {
    const k = model.tufekKutu
    const b = model.boy * patlatma
    const p = patlatmaPay ?? { minX: 0.35, maxX: 0.38, minY: 0.26, maxY: 0.3, minZ: 0.18, maxZ: 0.19 }
    return new Box3(
      new Vector3(k.min.x - b * p.minX, k.min.y - b * p.minY, k.min.z - b * p.minZ),
      new Vector3(k.max.x + b * p.maxX, k.max.y + b * p.maxY, k.max.z + b * p.maxZ),
    )
  }
  return model.tufekKutu
}

export function parcaKameraYerlesimi(merkezVec, boyutVec, boy, fov, enBoy, pay = {}) {
  const minBoy = boy * 0.16
  const yarim = new Vector3(
    Math.max(boyutVec.x, minBoy) * 0.65,
    Math.max(boyutVec.y, minBoy * 0.7) * 0.65,
    Math.max(boyutVec.z, minBoy * 0.6) * 0.65,
  )
  const kutu = new Box3(merkezVec.clone().sub(yarim), merkezVec.clone().add(yarim))
  return kameraYerlesimi(kutu, fov, enBoy, {
    yatay: 0.32,
    dikey: 0.16,
    dolgu: 1.42,
    ...pay,
  })
}
