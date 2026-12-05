import { PARCALAR, SABITLER } from '../data/parcalar.js'
import { karistir } from './rng.js'
import {
  pmx,
  ox,
  takasMutasyonu,
  tersCevirmeMutasyonu,
  arayaEklemeMutasyonu,
} from './operatorler.js'

function yuvaTablolari(parcalar) {
  const indeks = new Map(parcalar.map((p, i) => [p.id, i]))
  const onKosul = parcalar.map((p) => p.onKosul.map((id) => indeks.get(id)))
  const bagimli = parcalar.map(() => [])
  onKosul.forEach((liste, i) => liste.forEach((o) => bagimli[o].push(i)))
  return { onKosul, bagimli }
}

function caprazlamaFonksiyonu(tip) {
  return tip === 'ox' ? ox : pmx
}

function mutasyonFonksiyonu(tip) {
  if (tip === 'ters') return tersCevirmeMutasyonu
  if (tip === 'ekleme') return arayaEklemeMutasyonu
  return takasMutasyonu
}

function permutasyonMutasyonu(g, rng, tip, oran) {
  return rng() < oran ? mutasyonFonksiyonu(tip)(g, rng) : g.slice()
}

function simule(tip, birey, parcalar, sabitler, tablolar) {
  const n = parcalar.length
  const takma = tip === 'takma'
  const dolu = new Array(n).fill(!takma)
  const adimlar = []
  let zaman = 0
  let dogruParca = takma ? 0 : n
  let ihlalSayisi = 0
  let aletDegisimi = 0
  let yonDegisimi = 0
  let oncekiAlet = null
  let oncekiYon = null

  for (let k = 0; k < n; k++) {
    const yuva = birey.sira[k]
    const parca = takma ? birey.yerlesim[yuva] : yuva
    const yuvaParca = parcalar[yuva]
    let sure = takma ? yuvaParca.takmaSuresi : yuvaParca.sokmeSuresi

    const aletDegisti = oncekiAlet !== null && oncekiAlet !== yuvaParca.alet
    const yonDegisti = oncekiYon !== null && oncekiYon !== yuvaParca.yon
    if (aletDegisti) {
      sure += sabitler.ALET_DEGISIMI
      aletDegisimi++
    }
    if (yonDegisti) {
      sure += sabitler.YON_DEGISIMI
      yonDegisimi++
    }

    let ceza = 0
    const kontrol = takma ? tablolar.onKosul[yuva] : tablolar.bagimli[yuva]
    const ihlal = kontrol.some((o) => (takma ? !dolu[o] : dolu[o]))
    if (ihlal) {
      ceza += sabitler.SIRA_IHLALI
      ihlalSayisi++
    }

    const yanlis = takma && parca !== yuva
    if (yanlis) ceza += sabitler.YANLIS_YUVA
    else if (takma) dogruParca++

    dolu[yuva] = takma
    adimlar.push({
      adim: k + 1,
      yuva,
      parca,
      baslangic: zaman,
      sure,
      aletDegisti,
      yonDegisti,
      ihlal,
      yanlis,
      ceza,
    })
    zaman += sure + ceza
    oncekiAlet = yuvaParca.alet
    oncekiYon = yuvaParca.yon
  }

  return {
    fitness: zaman,
    dogruParca,
    ihlal: ihlalSayisi,
    aletDegisimi,
    yonDegisimi,
    adimlar,
  }
}

export function takmaProblemi(parcalar = PARCALAR, sabitler = SABITLER) {
  const n = parcalar.length
  const tablolar = yuvaTablolari(parcalar)
  const dizin = Array.from({ length: n }, (_, i) => i)
  return {
    tip: 'takma',
    n,
    rastgeleBirey(rng) {
      return { yerlesim: karistir(rng, dizin), sira: karistir(rng, dizin) }
    },
    caprazla(a, b, rng, caprazlamaTipi) {
      const [y1, y2] = pmx(a.yerlesim, b.yerlesim, rng)
      const [s1, s2] = caprazlamaFonksiyonu(caprazlamaTipi)(a.sira, b.sira, rng)
      return [
        { yerlesim: y1, sira: s1 },
        { yerlesim: y2, sira: s2 },
      ]
    },
    mutasyon(birey, rng, mutasyonTipi, oran) {
      return {
        yerlesim: permutasyonMutasyonu(birey.yerlesim, rng, 'takas', oran),
        sira: permutasyonMutasyonu(birey.sira, rng, mutasyonTipi, oran),
      }
    },
    degerlendir(birey) {
      return simule('takma', birey, parcalar, sabitler, tablolar)
    },
  }
}

export function sokmeProblemi(parcalar = PARCALAR, sabitler = SABITLER) {
  const n = parcalar.length
  const tablolar = yuvaTablolari(parcalar)
  const dizin = Array.from({ length: n }, (_, i) => i)
  return {
    tip: 'sokme',
    n,
    rastgeleBirey(rng) {
      return { sira: karistir(rng, dizin) }
    },
    caprazla(a, b, rng, caprazlamaTipi) {
      const [s1, s2] = caprazlamaFonksiyonu(caprazlamaTipi)(a.sira, b.sira, rng)
      return [{ sira: s1 }, { sira: s2 }]
    },
    mutasyon(birey, rng, mutasyonTipi, oran) {
      return { sira: permutasyonMutasyonu(birey.sira, rng, mutasyonTipi, oran) }
    },
    degerlendir(birey) {
      return simule('sokme', birey, parcalar, sabitler, tablolar)
    },
  }
}
