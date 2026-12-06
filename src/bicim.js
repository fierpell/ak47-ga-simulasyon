import { SILAHLAR, VARSAYILAN_SILAH_ID } from './data/silahlar.js'

export const sayiYaz = (deger, basamak = 1) =>
  Number(deger).toLocaleString('tr-TR', { maximumFractionDigits: basamak })

export const yerlesimMetni = (birey, parcalar, sinir) => {
  const girdiler = birey.yerlesim.map((p, yuva) => `${parcalar[p].no}→${parcalar[yuva].no}`)
  const kisa = girdiler.slice(0, sinir).join(' ')
  return girdiler.length > sinir ? `${kisa} …` : kisa
}

export const kucukHarf = (metin) => metin.toLocaleLowerCase('tr')

export const yuvaAdi = (ad) => (ad.endsWith('yuvası') ? ad : `${ad} yuvası`)

const VARSAYILAN_YONELME = SILAHLAR[VARSAYILAN_SILAH_ID].yonelme

export const yonelme = (parca, tablo = VARSAYILAN_YONELME) =>
  tablo?.[parca.id] ?? `${kucukHarf(parca.ad)} yuvasına`

export const ASAMA_RENK = { 1: '#6ee7b7', 2: '#7dd3fc', 3: '#a5b4fc', 4: '#f0abfc' }

export const adimDurumu = (adim) => {
  if (adim.yanlis) return 'yanlis'
  if (adim.ihlal) return 'ihlal'
  return 'dogru'
}

export const azHareket = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
