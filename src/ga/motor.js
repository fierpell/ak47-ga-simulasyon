import { rastgeleUreteci } from './rng.js'
import { turnuvaSecimi, ruletSecimi } from './operatorler.js'

function kopyala(birey) {
  return JSON.parse(JSON.stringify(birey))
}

export function calistir(problem, parametreler) {
  const p = parametreler
  const baslangic = performance.now()
  const rng = rastgeleUreteci(p.tohum)

  let populasyon = Array.from({ length: p.populasyon }, () => problem.rastgeleBirey(rng))
  let sonuclar = populasyon.map((b) => problem.degerlendir(b))

  const gecmis = []
  let enIyiBirey = null
  let enIyiSonuc = null
  let enIyiIterasyon = 0

  function kaydet(iterasyon) {
    let en = 0
    let toplam = 0
    let kotu = sonuclar[0].fitness
    sonuclar.forEach((s, i) => {
      toplam += s.fitness
      if (s.fitness < sonuclar[en].fitness) en = i
      if (s.fitness > kotu) kotu = s.fitness
    })
    gecmis.push({
      iterasyon,
      enIyi: sonuclar[en].fitness,
      ortalama: toplam / sonuclar.length,
      enKotu: kotu,
      enIyiBirey: kopyala(populasyon[en]),
      dogruParca: sonuclar[en].dogruParca,
      ihlal: sonuclar[en].ihlal,
    })
    if (enIyiSonuc === null || sonuclar[en].fitness < enIyiSonuc.fitness) {
      enIyiBirey = kopyala(populasyon[en])
      enIyiSonuc = sonuclar[en]
      enIyiIterasyon = iterasyon
    }
  }

  function sec(fitnesslar) {
    return p.secim === 'rulet'
      ? ruletSecimi(fitnesslar, rng)
      : turnuvaSecimi(fitnesslar, p.turnuvaBoyutu, rng)
  }

  kaydet(0)

  for (let iterasyon = 1; iterasyon <= p.iterasyon; iterasyon++) {
    const fitnesslar = sonuclar.map((s) => s.fitness)
    const sirali = fitnesslar.map((_, i) => i).sort((a, b) => fitnesslar[a] - fitnesslar[b])
    const yeni = []
    for (let i = 0; i < p.elitSayisi && i < p.populasyon; i++) {
      yeni.push(kopyala(populasyon[sirali[i]]))
    }

    while (yeni.length < p.populasyon) {
      const a = populasyon[sec(fitnesslar)]
      const b = populasyon[sec(fitnesslar)]
      const cocuklar =
        rng() < p.caprazlamaOrani
          ? problem.caprazla(a, b, rng, p.caprazlamaTipi)
          : [kopyala(a), kopyala(b)]
      for (const cocuk of cocuklar) {
        if (yeni.length >= p.populasyon) break
        yeni.push(problem.mutasyon(cocuk, rng, p.mutasyonTipi, p.mutasyonOrani))
      }
    }

    populasyon = yeni
    sonuclar = populasyon.map((b) => problem.degerlendir(b))
    kaydet(iterasyon)
  }

  return {
    gecmis,
    enIyi: { birey: enIyiBirey, sonuc: enIyiSonuc },
    sureMs: performance.now() - baslangic,
    enIyiyeUlasilanIterasyon: enIyiIterasyon,
    parametreler: { ...p },
  }
}
