import { describe, it, expect } from 'vitest'
import { acilisPozu, easeInOutCubic, montajKaymasi, patlatmaPozu, pozlariHesapla, ustelKatsayi, yayNoktasi } from './poz.js'
import { masaKonumlari } from './masa.js'
import { etiketYerlestir } from './etiketler.js'

const dinlenme = [
  [0, 0, 0],
  [10, 0, 0],
  [20, 0, 0],
]
const masa = [
  [0, -50, 0],
  [10, -50, 0],
  [20, -50, 0],
]
const yonler = [
  [0, 1, 0],
  [1, 0, 0],
  [0, -1, 0],
]

const adim = (k, yuva, parca, ek = {}) => ({
  adim: k + 1,
  yuva,
  parca,
  ihlal: false,
  yanlis: yuva !== parca,
  ...ek,
})

const girdi = (tip, adimlar, ilerleme) => ({ tip, adimlar, ilerleme, dinlenme, masa, yonler, boy: 100 })

describe('pozlariHesapla', () => {
  it('takmada birim yerleşim ve son ilerleme: tüm parçalar dinlenme merkezinde', () => {
    const adimlar = [adim(0, 0, 0), adim(1, 1, 1), adim(2, 2, 2)]
    const poz = pozlariHesapla(girdi('takma', adimlar, 3))
    poz.forEach((p, i) => {
      expect(p.merkez).toEqual(dinlenme[i])
      expect(p.durum).toBe('yerinde')
      expect(p.adim).toBe(i + 1)
    })
  })

  it('ilerleme 0: takmada hepsi masada, sökmede hepsi yerinde', () => {
    const adimlar = [adim(0, 0, 0), adim(1, 1, 1), adim(2, 2, 2)]
    const takma = pozlariHesapla(girdi('takma', adimlar, 0))
    takma.forEach((p, i) => {
      expect(p.merkez).toEqual(masa[i])
      expect(p.durum).toBe('masada')
      expect(p.adim).toBeNull()
    })
    const sokme = pozlariHesapla(girdi('sokme', adimlar, 0))
    sokme.forEach((p, i) => {
      expect(p.merkez).toEqual(dinlenme[i])
      expect(p.durum).toBe('yerinde')
    })
  })

  it('yanlış yerleşimde parçanın hedefi yanlış yuvanın merkezi', () => {
    const adimlar = [adim(0, 0, 1), adim(1, 1, 0), adim(2, 2, 2)]
    const poz = pozlariHesapla(girdi('takma', adimlar, 3))
    expect(poz[1].merkez).toEqual(dinlenme[0])
    expect(poz[0].merkez).toEqual(dinlenme[1])
    expect(poz[1].durum).toBe('yanlis')
    expect(poz[2].durum).toBe('yerinde')
  })

  it('aktif adımda parça yolda, ihlalli adım bitince turuncu', () => {
    const adimlar = [adim(0, 0, 0, { ihlal: true }), adim(1, 1, 1), adim(2, 2, 2)]
    const yolda = pozlariHesapla(girdi('takma', adimlar, 0.5))
    expect(yolda[0].durum).toBe('aktif')
    expect(yolda[0].adim).toBe(1)
    const bitti = pozlariHesapla(girdi('takma', adimlar, 1))
    expect(bitti[0].durum).toBe('ihlal')
  })

  it('sökmede son ilerleme: tüm parçalar masada', () => {
    const adimlar = [adim(0, 2, 2), adim(1, 1, 1, { ihlal: true }), adim(2, 0, 0)]
    const poz = pozlariHesapla(girdi('sokme', adimlar, 3))
    poz.forEach((p, i) => expect(p.merkez).toEqual(masa[i]))
    expect(poz[1].durum).toBe('ihlal')
    expect(poz[0].durum).toBe('masada')
  })
})

describe('masaKonumlari', () => {
  it('parçalar üst üste binmez', () => {
    const adet = 24
    const boyutlar = Array.from({ length: adet }, (_, i) => [20 + i * 7, 10 + (i % 5) * 6, 8])
    const konumlar = masaKonumlari({
      boyutlar,
      merkezX: 0,
      ustY: 0,
      z: 0,
      satirGenisligi: 380,
      bosluk: 6,
    })
    for (let a = 0; a < adet; a++) {
      for (let b = a + 1; b < adet; b++) {
        const xCakisma =
          Math.abs(konumlar[a][0] - konumlar[b][0]) < (boyutlar[a][0] + boyutlar[b][0]) / 2
        const yCakisma =
          Math.abs(konumlar[a][1] - konumlar[b][1]) < (boyutlar[a][1] + boyutlar[b][1]) / 2
        expect(xCakisma && yCakisma).toBe(false)
      }
    }
  })
})

describe('hareket yardimcilari', () => {
  it('easeInOutCubic uc noktalari ve simetrisi', () => {
    expect(easeInOutCubic(0)).toBe(0)
    expect(easeInOutCubic(1)).toBe(1)
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5, 10)
    expect(easeInOutCubic(0.25) + easeInOutCubic(0.75)).toBeCloseTo(1, 10)
    expect(easeInOutCubic(0.3)).toBeLessThan(easeInOutCubic(0.6))
  })

  it('montaj yonunde iceri kayma: baslangicta dista, sonda yuvada', () => {
    const hedef = [10, 5, 0]
    const yon = [1, 0, 0]
    expect(montajKaymasi(hedef, yon, 20, 0)).toEqual([30, 5, 0])
    expect(montajKaymasi(hedef, yon, 20, 1)).toEqual(hedef)
    const orta = montajKaymasi(hedef, yon, 20, 0.5)
    expect(orta[0]).toBeGreaterThan(10)
    expect(orta[0]).toBeLessThan(30)
  })

  it('takmada son parcada parca yuvaya montaj yonunden girer', () => {
    const adimlar = [adim(0, 0, 0)]
    const bas = pozlariHesapla(girdi('takma', adimlar, 0.8001))
    const son = pozlariHesapla(girdi('takma', adimlar, 0.99))
    expect(bas[0].merkez[0]).toBeCloseTo(dinlenme[0][0], 5)
    expect(son[0].merkez[0]).toBeCloseTo(dinlenme[0][0], 5)
    expect(bas[0].merkez[1]).toBeGreaterThan(son[0].merkez[1])
    expect(son[0].merkez[1]).toBeGreaterThan(dinlenme[0][1])
  })

  it('ustel yumusatma katsayisi ve acilis pozu', () => {
    expect(ustelKatsayi(0, 0.1)).toBe(0)
    expect(ustelKatsayi(10, 0.1)).toBeCloseTo(1, 5)
    expect(ustelKatsayi(0.1, 0)).toBe(1)
    expect(acilisPozu(dinlenme[0], masa[0], 0, 0, 3)).toEqual(dinlenme[0])
    expect(acilisPozu(dinlenme[2], masa[2], 1, 2, 3)).toEqual(masa[2])
  })

  it('patlatma pozu: 0 oraninda dinlenmede, 1 oraninda eksen boyunca acilir', () => {
    expect(patlatmaPozu([10, 20, 0], 'suppressor', 100, 0)).toEqual([10, 20, 0])
    const acik = patlatmaPozu([10, 20, 0], 'suppressor', 100, 1)
    expect(acik[0]).toBeGreaterThan(40)
    expect(acik[1]).toBe(22)
    expect(patlatmaPozu([10, 20, 0], 'receiver', 100, 1)).toEqual([10, 20, 0])
  })

  it('yay noktasi uclarda bas/son ve ortada yukselir', () => {
    expect(yayNoktasi([0, 0, 0], [100, 0, 0], 25, 0)).toEqual([0, 0, 0])
    expect(yayNoktasi([0, 0, 0], [100, 0, 0], 25, 1)).toEqual([100, 0, 0])
    const orta = yayNoktasi([0, 0, 0], [100, 0, 0], 25, 0.5)
    expect(orta[0]).toBeCloseTo(50, 5)
    expect(orta[1]).toBeCloseTo(25, 5)
  })
})

describe('etiketYerlestir', () => {
  it('ayni noktaya yigilan ust etiketleri cakismadan ayirir', () => {
    const ogeler = Array.from({ length: 6 }, (_, i) => ({
      indeks: i,
      ax: 500 + i * 2,
      ay: 300,
      ustMu: true,
      serbest: false,
    }))
    const sonuc = etiketYerlestir(ogeler, {
      en: 1280,
      yuk: 720,
      minAralik: 28,
      kenarSol: 40,
      kenarSag: 1240,
      ustRayY: 220,
      altRayY: 460,
    })
    const xs = Array.from(sonuc.values())
      .map((v) => v.lx)
      .sort((a, b) => a - b)
    for (let i = 1; i < xs.length; i++) {
      expect(xs[i] - xs[i - 1]).toBeGreaterThanOrEqual(26)
    }
  })
})
