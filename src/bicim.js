export const sayiYaz = (deger, basamak = 1) =>
  Number(deger).toLocaleString('tr-TR', { maximumFractionDigits: basamak })

export const yerlesimMetni = (birey, parcalar, sinir) => {
  const girdiler = birey.yerlesim.map((p, yuva) => `${parcalar[p].no}→${parcalar[yuva].no}`)
  const kisa = girdiler.slice(0, sinir).join(' ')
  return girdiler.length > sinir ? `${kisa} …` : kisa
}

export const kucukHarf = (metin) => metin.toLocaleLowerCase('tr')

export const yuvaAdi = (ad) => (ad.endsWith('yuvası') ? ad : `${ad} yuvası`)

const YONELME = {
  1: 'gövdeye',
  2: 'namluya',
  3: 'gez yuvasına',
  4: 'geze',
  5: 'gaz bloğuna',
  6: 'arpacığa',
  7: 'namlu frenine',
  8: 'tetik grubuna',
  9: 'emniyet koluna',
  10: 'tetik korkuluğuna',
  11: 'şarjör mandalına',
  12: 'kabzaya',
  13: 'dipçiğe',
  14: 'alt el kundağına',
  15: 'temizleme çubuğuna',
  16: 'gaz borusuna',
  17: 'üst el kundağına',
  18: 'el kundağı mandalına',
  19: 'sürgüye',
  20: 'toz kapağına',
  21: 'şarjöre',
}

export const yonelme = (parca) => YONELME[parca.no] ?? `${kucukHarf(parca.ad)} yuvasına`

export const ASAMA_RENK = { 1: '#6ee7b7', 2: '#7dd3fc', 3: '#a5b4fc', 4: '#f0abfc' }

export const adimDurumu = (adim) => {
  if (adim.yanlis) return 'yanlis'
  if (adim.ihlal) return 'ihlal'
  return 'dogru'
}

export const azHareket = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
