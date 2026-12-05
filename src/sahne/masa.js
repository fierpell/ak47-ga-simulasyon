export function masaKonumlari({ boyutlar, merkezX, ustY, z, satirGenisligi, bosluk, satirAraligi }) {
  const aralik = satirAraligi ?? bosluk * 2.5
  const sirali = boyutlar
    .map((_, indeks) => indeks)
    .sort((a, b) => boyutlar[b][0] - boyutlar[a][0] || a - b)

  const satirlar = []
  sirali.forEach((indeks) => {
    const genislik = boyutlar[indeks][0]
    let satir = satirlar.find(
      (s) => s.parcalar.length === 0 || s.genislik + bosluk + genislik <= satirGenisligi,
    )
    if (!satir) {
      satir = { parcalar: [], genislik: 0, yukseklik: 0 }
      satirlar.push(satir)
    }
    satir.genislik += (satir.parcalar.length ? bosluk : 0) + genislik
    satir.parcalar.push(indeks)
    satir.yukseklik = Math.max(satir.yukseklik, boyutlar[indeks][1])
  })

  const konumlar = []
  let imlec = ustY - aralik
  satirlar.forEach((s) => {
    const y = imlec - s.yukseklik / 2
    let x = merkezX - s.genislik / 2
    s.parcalar.forEach((indeks) => {
      const genislik = boyutlar[indeks][0]
      konumlar[indeks] = [x + genislik / 2, y, z]
      x += genislik + bosluk
    })
    imlec -= s.yukseklik + aralik
  })
  return konumlar
}
