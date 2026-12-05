import { rastgeleTamsayi } from './rng.js'

function kesimNoktalari(rng, n) {
  const x = rastgeleTamsayi(rng, n)
  const y = rastgeleTamsayi(rng, n)
  return x <= y ? [x, y] : [y, x]
}

function pmxCocuk(a, b, bas, son) {
  const n = a.length
  const cocuk = new Array(n).fill(-1)
  const aradakiler = new Set()
  for (let i = bas; i <= son; i++) {
    cocuk[i] = a[i]
    aradakiler.add(a[i])
  }
  for (let i = bas; i <= son; i++) {
    if (aradakiler.has(b[i])) continue
    let konum = i
    while (cocuk[konum] !== -1) {
      konum = b.indexOf(a[konum])
    }
    cocuk[konum] = b[i]
  }
  for (let i = 0; i < n; i++) {
    if (cocuk[i] === -1) cocuk[i] = b[i]
  }
  return cocuk
}

export function pmx(a, b, rng) {
  const [bas, son] = kesimNoktalari(rng, a.length)
  return [pmxCocuk(a, b, bas, son), pmxCocuk(b, a, bas, son)]
}

function oxCocuk(a, b, bas, son) {
  const n = a.length
  const cocuk = new Array(n).fill(-1)
  const aradakiler = new Set()
  for (let i = bas; i <= son; i++) {
    cocuk[i] = a[i]
    aradakiler.add(a[i])
  }
  let yaz = (son + 1) % n
  for (let k = 0; k < n; k++) {
    const gen = b[(son + 1 + k) % n]
    if (aradakiler.has(gen)) continue
    cocuk[yaz] = gen
    yaz = (yaz + 1) % n
  }
  return cocuk
}

export function ox(a, b, rng) {
  const [bas, son] = kesimNoktalari(rng, a.length)
  return [oxCocuk(a, b, bas, son), oxCocuk(b, a, bas, son)]
}

export function takasMutasyonu(g, rng) {
  const yeni = g.slice()
  const i = rastgeleTamsayi(rng, yeni.length)
  let j = rastgeleTamsayi(rng, yeni.length - 1)
  if (j >= i) j++
  const gecici = yeni[i]
  yeni[i] = yeni[j]
  yeni[j] = gecici
  return yeni
}

export function tersCevirmeMutasyonu(g, rng) {
  const [bas, son] = kesimNoktalari(rng, g.length)
  const yeni = g.slice()
  const ters = yeni.slice(bas, son + 1).reverse()
  for (let i = 0; i < ters.length; i++) yeni[bas + i] = ters[i]
  return yeni
}

export function arayaEklemeMutasyonu(g, rng) {
  const yeni = g.slice()
  const i = rastgeleTamsayi(rng, yeni.length)
  const [gen] = yeni.splice(i, 1)
  const j = rastgeleTamsayi(rng, yeni.length + 1)
  yeni.splice(j, 0, gen)
  return yeni
}

export function turnuvaSecimi(fitnesslar, k, rng) {
  let en = rastgeleTamsayi(rng, fitnesslar.length)
  for (let i = 1; i < k; i++) {
    const aday = rastgeleTamsayi(rng, fitnesslar.length)
    if (fitnesslar[aday] < fitnesslar[en]) en = aday
  }
  return en
}

export function ruletSecimi(fitnesslar, rng) {
  const agirliklar = fitnesslar.map((f) => 1 / Math.max(f, 1e-9))
  const toplam = agirliklar.reduce((s, w) => s + w, 0)
  let hedef = rng() * toplam
  for (let i = 0; i < agirliklar.length; i++) {
    hedef -= agirliklar[i]
    if (hedef < 0) return i
  }
  return agirliklar.length - 1
}
