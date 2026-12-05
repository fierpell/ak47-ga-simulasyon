import { Vector3 } from 'three'

export const KAMERA_YATAY = 0.34
export const KAMERA_DIKEY = 0.2

export function kameraYerlesimi(sinir, fov, enBoy) {
  const merkez = sinir.getCenter(new Vector3())
  const yon = new Vector3(
    Math.sin(KAMERA_YATAY) * Math.cos(KAMERA_DIKEY),
    Math.sin(KAMERA_DIKEY),
    Math.cos(KAMERA_YATAY) * Math.cos(KAMERA_DIKEY),
  )
  const sag = new Vector3(0, 1, 0).cross(yon).normalize()
  const yukari = yon.clone().cross(sag).normalize()
  const tanYari = Math.tan((fov * Math.PI) / 360)

  let uzaklik = 0
  for (let i = 0; i < 8; i++) {
    const kose = new Vector3(
      i & 1 ? sinir.max.x : sinir.min.x,
      i & 2 ? sinir.max.y : sinir.min.y,
      i & 4 ? sinir.max.z : sinir.min.z,
    ).sub(merkez)
    const derinlik = kose.dot(yon)
    const gerekli =
      derinlik + Math.max(Math.abs(kose.dot(yukari)) / tanYari, Math.abs(kose.dot(sag)) / (tanYari * enBoy))
    uzaklik = Math.max(uzaklik, gerekli)
  }
  uzaklik *= 1.1

  return {
    merkez,
    uzaklik,
    konum: merkez.clone().addScaledVector(yon, uzaklik),
  }
}
