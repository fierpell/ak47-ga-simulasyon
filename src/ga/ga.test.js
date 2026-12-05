import { describe, it, expect } from 'vitest'
import { PARCALAR, SABITLER } from '../data/parcalar.js'
import { rastgeleUreteci, karistir } from './rng.js'
import {
  pmx,
  ox,
  takasMutasyonu,
  tersCevirmeMutasyonu,
  arayaEklemeMutasyonu,
} from './operatorler.js'
import { takmaProblemi, sokmeProblemi } from './problem.js'
import { calistir } from './motor.js'
import { logCsv } from './log.js'
import { VARSAYILAN, KOTU_AYAR } from './varsayilanlar.js'

const N = 21
const birim = Array.from({ length: N }, (_, i) => i)
const TOHUMLAR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

function gecerliMi(g) {
  return g.length === N && [...g].sort((a, b) => a - b).every((v, i) => v === i)
}

function topolojikSira() {
  const indeks = new Map(PARCALAR.map((p, i) => [p.id, i]))
  const sira = []
  const yapildi = new Set()
  while (sira.length < N) {
    for (let i = 0; i < N; i++) {
      if (yapildi.has(i)) continue
      if (PARCALAR[i].onKosul.every((id) => yapildi.has(indeks.get(id)))) {
        sira.push(i)
        yapildi.add(i)
      }
    }
  }
  return sira
}

describe('operatörler', () => {
  it('pmx, ox ve mutasyonlar geçerli permütasyon üretir', () => {
    const rng = rastgeleUreteci(7)
    for (let i = 0; i < 200; i++) {
      const a = karistir(rng, birim)
      const b = karistir(rng, birim)
      for (const f of [pmx, ox]) {
        const [c1, c2] = f(a, b, rng)
        expect(gecerliMi(c1)).toBe(true)
        expect(gecerliMi(c2)).toBe(true)
      }
      expect(gecerliMi(takasMutasyonu(a, rng))).toBe(true)
      expect(gecerliMi(tersCevirmeMutasyonu(a, rng))).toBe(true)
      expect(gecerliMi(arayaEklemeMutasyonu(a, rng))).toBe(true)
    }
  })
})

describe('değerlendirme', () => {
  const takma = takmaProblemi()
  const sokme = sokmeProblemi()
  const sira = topolojikSira()

  it('takma: doğru yerleşim ve geçerli sıra 21 doğru, 0 ihlal verir', () => {
    const sonuc = takma.degerlendir({ yerlesim: birim, sira })
    expect(sonuc.dogruParca).toBe(21)
    expect(sonuc.ihlal).toBe(0)
  })

  it('takma: iki parçanın yeri değişirse fitness 2 x YANLIS_YUVA artar', () => {
    const temel = takma.degerlendir({ yerlesim: birim, sira })
    const yerlesim = birim.slice()
    yerlesim[3] = 9
    yerlesim[9] = 3
    const sonuc = takma.degerlendir({ yerlesim, sira })
    expect(sonuc.fitness).toBe(temel.fitness + 2 * SABITLER.YANLIS_YUVA)
    expect(sonuc.dogruParca).toBe(19)
  })

  it('takma: namlu gövdeden önce takılırsa ihlal oluşur', () => {
    const ters = [1, 0, ...sira.filter((y) => y !== 0 && y !== 1)]
    expect(takma.degerlendir({ yerlesim: birim, sira: ters }).ihlal).toBeGreaterThanOrEqual(1)
  })

  it('sökme: ters topolojik sıra ihlalsizdir, önce gövde sökülürse ihlal olur', () => {
    const ters = sira.slice().reverse()
    const iyi = sokme.degerlendir({ sira: ters })
    expect(iyi.ihlal).toBe(0)
    expect(iyi.dogruParca).toBe(21)
    const kotu = sokme.degerlendir({ sira })
    expect(kotu.ihlal).toBeGreaterThan(0)
  })
})

describe('motor', () => {
  it('aynı tohum aynı geçmişi üretir', () => {
    const problem = takmaProblemi()
    const parametreler = { ...VARSAYILAN, iterasyon: 30 }
    const a = calistir(problem, parametreler)
    const b = calistir(problem, parametreler)
    expect(a.gecmis).toEqual(b.gecmis)
    expect(a.gecmis).toHaveLength(31)
  })

  it('log CSV başlığı ve satır sayısı doğrudur', () => {
    const problem = takmaProblemi()
    const sonuc = calistir(problem, { ...VARSAYILAN, iterasyon: 3 })
    const csv = logCsv(sonuc, problem)
    expect(csv.charCodeAt(0)).toBe(0xfeff)
    const satirlar = csv.slice(1).split('\r\n')
    expect(satirlar[0]).toBe('iterasyon;en_iyi;ortalama;en_kotu;dogru_parca;ihlal;yerlesim;sira')
    expect(satirlar).toHaveLength(5)
  })

  it('takmada varsayılan ayar çoğu tohumda 21 doğru ve 0 ihlale ulaşır', () => {
    const problem = takmaProblemi()
    let basarili = 0
    for (const tohum of TOHUMLAR) {
      const sonuc = calistir(problem, { ...VARSAYILAN, tohum })
      const son = sonuc.gecmis[sonuc.gecmis.length - 1]
      if (son.dogruParca === 21 && son.ihlal === 0) basarili++
      expect(sonuc.gecmis[5].dogruParca).toBeLessThan(21)
    }
    expect(basarili).toBeGreaterThanOrEqual(8)
  })

  it('kötü ayar çoğu tohumda en fazla 12 doğru parça verir', () => {
    const problem = takmaProblemi()
    let az = 0
    for (const tohum of TOHUMLAR) {
      const sonuc = calistir(problem, { ...KOTU_AYAR, tohum })
      if (sonuc.gecmis[sonuc.gecmis.length - 1].dogruParca <= 12) az++
    }
    expect(az).toBeGreaterThanOrEqual(8)
  })

  it('sökmede varsayılan ayar en az 9 tohumda ihlalsiz sonuç verir', () => {
    const problem = sokmeProblemi()
    let basarili = 0
    for (const tohum of TOHUMLAR) {
      const sonuc = calistir(problem, { ...VARSAYILAN, tohum })
      if (sonuc.gecmis[sonuc.gecmis.length - 1].ihlal === 0) basarili++
    }
    expect(basarili).toBeGreaterThanOrEqual(9)
  })

  it('varsayılan ayarla tek çalıştırma 500 ms altındadır', () => {
    const sonuc = calistir(takmaProblemi(), VARSAYILAN)
    expect(sonuc.sureMs).toBeLessThan(500)
  })
})
