export function rastgeleUreteci(tohum) {
  let durum = tohum >>> 0
  return function rastgele() {
    durum = (durum + 0x6d2b79f5) >>> 0
    let t = durum
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function rastgeleTamsayi(rng, n) {
  return Math.floor(rng() * n)
}

export function karistir(rng, dizi) {
  const sonuc = dizi.slice()
  for (let i = sonuc.length - 1; i > 0; i--) {
    const j = rastgeleTamsayi(rng, i + 1)
    const gecici = sonuc[i]
    sonuc[i] = sonuc[j]
    sonuc[j] = gecici
  }
  return sonuc
}
