import { VARSAYILAN } from './ga/varsayilanlar.js'

export const ALANLAR = [
  { anahtar: 'populasyon', etiket: 'Popülasyon', min: 10, max: 500, adim: 1 },
  { anahtar: 'iterasyon', etiket: 'İterasyon (nesil)', min: 1, max: 1000, adim: 1 },
  { anahtar: 'caprazlamaOrani', etiket: 'Çaprazlama oranı', min: 0, max: 1, adim: 0.05 },
  { anahtar: 'mutasyonOrani', etiket: 'Mutasyon oranı', min: 0, max: 1, adim: 0.05 },
  { anahtar: 'elitSayisi', etiket: 'Elit sayısı', min: 0, max: 10, adim: 1 },
  { anahtar: 'turnuvaBoyutu', etiket: 'Turnuva boyutu', min: 2, max: 10, adim: 1 },
  { anahtar: 'tohum', etiket: 'Tohum', min: 0, max: 999999, adim: 1 },
]

export const SECIMLER = [
  { deger: 'turnuva', etiket: 'Turnuva' },
  { deger: 'rulet', etiket: 'Rulet' },
]

export const CAPRAZLAMALAR = [
  { deger: 'pmx', etiket: 'PMX' },
  { deger: 'ox', etiket: 'OX' },
]

export const MUTASYONLAR = [
  { deger: 'takas', etiket: 'Takas' },
  { deger: 'ters', etiket: 'Ters çevirme' },
  { deger: 'ekleme', etiket: 'Araya ekleme' },
]

export function formuTemizle(form) {
  const sonuc = { ...form }
  ALANLAR.forEach(({ anahtar, min, max }) => {
    const sayi = Number(form[anahtar])
    const deger = Number.isFinite(sayi) && form[anahtar] !== '' ? sayi : VARSAYILAN[anahtar]
    const sinirli = Math.min(max, Math.max(min, deger))
    sonuc[anahtar] = Number.isInteger(min) && max > 1 ? Math.round(sinirli) : sinirli
  })
  sonuc.elitSayisi = Math.min(sonuc.elitSayisi, sonuc.populasyon)
  return sonuc
}
