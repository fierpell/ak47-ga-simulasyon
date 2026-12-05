export const ADIM_SURESI = 0.8

const GIRIS_ORANI = 0.12
const KAYMA_BASLANGICI = 0.8
const GEVSEME_ORANI = 0.15
const GEVSEME_CIKISI = 0.4

const sinirla = (x, alt, ust) => Math.min(ust, Math.max(alt, x))
const karisim = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const topla = (a, b, k) => a.map((v, i) => v + b[i] * k)

export const PATLATMA_OFSET = {
  receiver: [0, 0, 0],
  barrel: [0.13, 0, 0],
  rear_sight_block: [0.06, 0.11, 0],
  rear_sight_leaf: [0.06, 0.21, 0],
  gas_block: [0.19, 0.1, 0],
  front_sight: [0.25, 0.1, 0],
  muzzle_brake: [0.33, 0, 0],
  trigger: [-0.02, -0.07, 0.1],
  safety: [-0.03, 0.03, 0.14],
  trigger_guard: [-0.01, -0.14, 0],
  mag_catch: [0.03, -0.18, 0.04],
  pistol_grip: [-0.08, -0.19, 0],
  stock: [-0.21, -0.02, 0],
  lower_handguard: [0.11, -0.12, 0],
  cleaning_rod: [0.2, -0.19, 0],
  gas_tube: [0.13, 0.14, 0],
  upper_handguard: [0.13, 0.24, 0],
  handguard_latch: [0.08, 0.08, 0.13],
  bolt: [0.02, 0.12, 0.08],
  dust_cover: [-0.02, 0.22, 0],
  magazine: [0.04, -0.24, 0],
}

export const easeInOutCubic = (t) => {
  const x = sinirla(t, 0, 1)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

export const easeOutCubic = (t) => 1 - Math.pow(1 - sinirla(t, 0, 1), 3)

export const ustelKatsayi = (dt, tau) => (tau <= 0 ? 1 : 1 - Math.exp(-dt / tau))

export function montajKaymasi(hedef, yon, mesafe, t) {
  return topla(hedef, yon, mesafe * (1 - easeOutCubic(t)))
}

export function acilisPozu(dinlenme, masa, t, sira, adet) {
  const gecikme = adet > 1 ? (sira / (adet - 1)) * 0.4 : 0
  const yerel = easeInOutCubic((t * 1.4 - gecikme) / 1)
  return karisim(dinlenme, masa, yerel)
}

export function patlatmaPozu(dinlenme, id, boy, oran) {
  const k = easeInOutCubic(sinirla(oran, 0, 1))
  if (k <= 0) return [dinlenme[0], dinlenme[1], dinlenme[2]]
  const v = PATLATMA_OFSET[id] ?? [0, 0, 0]
  return [dinlenme[0] + v[0] * boy * k, dinlenme[1] + v[1] * boy * k, dinlenme[2] + v[2] * boy * k]
}

export function yayNoktasi(bas, son, yukseklik, t) {
  const u = sinirla(t, 0, 1)
  if (u <= 0) return [bas[0], bas[1], bas[2]]
  if (u >= 1) return [son[0], son[1], son[2]]
  return [
    bas[0] + (son[0] - bas[0]) * u,
    bas[1] + (son[1] - bas[1]) * u + Math.sin(Math.PI * u) * yukseklik,
    bas[2] + (son[2] - bas[2]) * u,
  ]
}

function takmaPozu(adim, k, p, girdi) {
  const { ilerleme, dinlenme, masa, yonler, boy } = girdi
  if (!adim || ilerleme <= k) return { merkez: masa[p], durum: 'masada', adim: null, t: 0, titreme: 0 }
  const t = sinirla(ilerleme - k, 0, 1)
  const hedef = dinlenme[adim.yuva]
  if (t < 1) {
    const yon = yonler[adim.yuva]
    const mesafe = boy * GIRIS_ORANI
    if (t < KAYMA_BASLANGICI) {
      const u = t / KAYMA_BASLANGICI
      const giris = topla(hedef, yon, mesafe)
      const merkez = karisim(masa[p], giris, easeInOutCubic(u))
      merkez[1] += Math.sin(Math.PI * u) * boy * 0.15
      return { merkez, durum: 'aktif', adim: k + 1, t, titreme: 0 }
    }
    const v = (t - KAYMA_BASLANGICI) / (1 - KAYMA_BASLANGICI)
    return { merkez: montajKaymasi(hedef, yon, mesafe, v), durum: 'aktif', adim: k + 1, t, titreme: 0 }
  }
  const durum = adim.yanlis ? 'yanlis' : adim.ihlal ? 'ihlal' : 'yerinde'
  return { merkez: hedef, durum, adim: k + 1, t: 1, titreme: 0 }
}

function sokmePozu(adim, k, p, girdi) {
  const { ilerleme, dinlenme, masa, yonler, boy } = girdi
  if (!adim || ilerleme <= k) return { merkez: dinlenme[p], durum: 'yerinde', adim: null, t: 0, titreme: 0 }
  const t = sinirla(ilerleme - k, 0, 1)
  if (t < 1) {
    const mesafe = boy * GIRIS_ORANI
    const dis = topla(dinlenme[p], yonler[p], mesafe)
    if (t < GEVSEME_ORANI) {
      const titreme = Math.sin(Math.PI * (t / GEVSEME_ORANI))
      return { merkez: dinlenme[p], durum: 'aktif', adim: k + 1, t, titreme }
    }
    if (t < GEVSEME_CIKISI) {
      const u = (t - GEVSEME_ORANI) / (GEVSEME_CIKISI - GEVSEME_ORANI)
      const merkez = karisim(dinlenme[p], dis, easeInOutCubic(u))
      return { merkez, durum: 'aktif', adim: k + 1, t, titreme: 0 }
    }
    const u = (t - GEVSEME_CIKISI) / (1 - GEVSEME_CIKISI)
    const merkez = karisim(dis, masa[p], easeInOutCubic(u))
    merkez[1] += Math.sin(Math.PI * u) * boy * 0.12
    return { merkez, durum: 'aktif', adim: k + 1, t, titreme: 0 }
  }
  return { merkez: masa[p], durum: adim.ihlal ? 'ihlal' : 'masada', adim: k + 1, t: 1, titreme: 0 }
}

export function pozlariHesapla({ tip, adimlar = [], ilerleme, dinlenme, masa, yonler, boy }) {
  const adimSirasi = new Map(adimlar.map((a, k) => [a.parca, k]))
  const girdi = { ilerleme, dinlenme, masa, yonler, boy }
  const hesapla = tip === 'takma' ? takmaPozu : sokmePozu
  return dinlenme.map((_, p) => {
    const k = adimSirasi.get(p)
    return hesapla(k === undefined ? null : adimlar[k], k, p, girdi)
  })
}

export function adimUclari(tip, adim, dinlenme, masa) {
  if (tip === 'takma') return { bas: masa[adim.parca], son: dinlenme[adim.yuva] }
  return { bas: dinlenme[adim.parca], son: masa[adim.parca] }
}
