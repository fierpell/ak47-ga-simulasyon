import { PARCALAR } from '../data/parcalar.js'

const BASLIK = 'iterasyon;en_iyi;ortalama;en_kotu;dogru_parca;ihlal;yerlesim;sira'

function sayi(deger) {
  return String(Math.round(deger * 100) / 100).replace('.', ',')
}

export function logCsv(sonuc, problem, parcalar = PARCALAR) {
  const satirlar = sonuc.gecmis.map((kayit) => {
    const birey = kayit.enIyiBirey
    const yerlesim =
      problem.tip === 'takma'
        ? birey.yerlesim.map((p, yuva) => `${parcalar[p].no}→${parcalar[yuva].no}`).join(' ')
        : ''
    const sira = birey.sira.map((yuva) => parcalar[yuva].no).join('-')
    return [
      kayit.iterasyon,
      sayi(kayit.enIyi),
      sayi(kayit.ortalama),
      sayi(kayit.enKotu),
      kayit.dogruParca,
      kayit.ihlal,
      yerlesim,
      sira,
    ].join(';')
  })
  return '﻿' + [BASLIK, ...satirlar].join('\r\n')
}
