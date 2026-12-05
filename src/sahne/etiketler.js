const SVG_NS = 'http://www.w3.org/2000/svg'

export const PIRINC = '#f0e2a8'

function grupAyir(liste, { minAralik, kenarSol, kenarSag }) {
  if (liste.length === 0) return []
  const sirali = [...liste].sort((a, b) => a.ax - b.ax)
  const n = sirali.length
  const toplamGerekli = (n - 1) * minAralik
  const mevcutAlan = Math.max(1, kenarSag - kenarSol)
  const aralik = toplamGerekli <= mevcutAlan ? minAralik : mevcutAlan / Math.max(1, n - 1)

  const bloklar = []
  for (let i = 0; i < n; i++) {
    const hedef = Math.min(kenarSag, Math.max(kenarSol, sirali[i].ax)) - i * aralik
    bloklar.push({ bas: i, adet: 1, toplam: hedef })
    while (bloklar.length >= 2) {
      const b = bloklar[bloklar.length - 1]
      const a = bloklar[bloklar.length - 2]
      if (a.toplam / a.adet <= b.toplam / b.adet) break
      a.adet += b.adet
      a.toplam += b.toplam
      bloklar.pop()
    }
  }

  const xs = new Array(n)
  bloklar.forEach((b) => {
    const ort = b.toplam / b.adet
    for (let k = 0; k < b.adet; k++) {
      const i = b.bas + k
      xs[i] = ort + i * aralik
    }
  })

  if (xs[0] < kenarSol) {
    const kay = kenarSol - xs[0]
    for (let i = 0; i < n; i++) xs[i] += kay
  }
  if (xs[n - 1] > kenarSag) {
    const kay = xs[n - 1] - kenarSag
    for (let i = 0; i < n; i++) xs[i] = Math.max(kenarSol, xs[i] - kay)
  }
  for (let i = 1; i < n; i++) {
    if (xs[i] < xs[i - 1] + aralik) xs[i] = xs[i - 1] + aralik
  }
  if (xs[n - 1] > kenarSag) {
    xs[n - 1] = kenarSag
    for (let i = n - 2; i >= 0; i--) {
      if (xs[i] > xs[i + 1] - aralik) xs[i] = xs[i + 1] - aralik
    }
  }

  return sirali.map((o, i) => ({
    ...o,
    lx: Math.min(kenarSag, Math.max(kenarSol, xs[i])),
    kat: toplamGerekli > mevcutAlan ? i % 2 : 0,
  }))
}

export function etiketYerlestir(ogeler, secenekler) {
  const {
    en,
    yuk,
    minAralik = 29,
    kenarSol = 28,
    kenarSag = en - 28,
    ustRayY,
    altRayY,
    ustSinir = 72,
    altSinir = yuk - 140,
  } = secenekler

  const ust = []
  const alt = []
  const serbest = []

  ogeler.forEach((o) => {
    if (o.serbest) serbest.push(o)
    else if (o.ustMu) ust.push(o)
    else alt.push(o)
  })

  const sonuc = new Map()
  const guvenliSol = Math.min(kenarSol, en - 40)
  const guvenliSag = Math.max(guvenliSol + 20, kenarSag)

  grupAyir(ust, { minAralik, kenarSol: guvenliSol, kenarSag: guvenliSag }).forEach((o) => {
    const ly = Math.max(ustSinir, ustRayY - o.kat * 22)
    sonuc.set(o.indeks, { lx: o.lx, ly, ax: o.ax, ay: o.ay, cizgili: true })
  })

  grupAyir(alt, { minAralik, kenarSol: guvenliSol, kenarSag: guvenliSag }).forEach((o) => {
    const ly = Math.min(altSinir, altRayY + o.kat * 22)
    sonuc.set(o.indeks, { lx: o.lx, ly, ax: o.ax, ay: o.ay, cizgili: true })
  })

  serbest.forEach((o) => {
    sonuc.set(o.indeks, {
      lx: Math.min(guvenliSag, Math.max(guvenliSol, o.ax)),
      ly: Math.max(ustSinir, Math.min(altSinir, o.ay - 18)),
      ax: o.ax,
      ay: o.ay,
      cizgili: true,
    })
  })

  return sonuc
}

export function katmanKur(kok, parcalar) {
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('class', 'etiket-svg')
  svg.setAttribute('aria-hidden', 'true')
  kok.appendChild(svg)

  const cizgiler = parcalar.map(() => {
    const yol = document.createElementNS(SVG_NS, 'polyline')
    yol.setAttribute('fill', 'none')
    yol.setAttribute('stroke-width', '1')
    yol.setAttribute('class', 'etiket-cizgi')
    yol.style.display = 'none'
    svg.appendChild(yol)
    return yol
  })

  const noktalar = parcalar.map(() => {
    const daire = document.createElementNS(SVG_NS, 'circle')
    daire.setAttribute('r', '2.5')
    daire.setAttribute('class', 'etiket-nokta')
    daire.style.display = 'none'
    svg.appendChild(daire)
    return daire
  })

  const rozetler = parcalar.map(() => {
    const oge = document.createElement('div')
    oge.className = 'sahne-rozet'
    oge.style.display = 'none'
    kok.appendChild(oge)
    return oge
  })

  const aktifEtiket = document.createElement('div')
  aktifEtiket.className = 'sahne-aktif-etiket'
  aktifEtiket.style.display = 'none'
  kok.appendChild(aktifEtiket)

  const ipucu = document.createElement('div')
  ipucu.className = 'sahne-ipucu'
  ipucu.style.display = 'none'
  kok.appendChild(ipucu)

  const cezalar = Array.from({ length: 4 }, () => {
    const oge = document.createElement('div')
    oge.className = 'sahne-ceza'
    oge.style.display = 'none'
    kok.appendChild(oge)
    return oge
  })

  const temizle = () => {
    svg.remove()
    ;[...rozetler, aktifEtiket, ipucu, ...cezalar].forEach((oge) => oge.remove())
  }

  return { svg, cizgiler, noktalar, rozetler, aktifEtiket, ipucu, cezalar, temizle }
}

export function konumla(oge, x, y, ek = '') {
  oge.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${ek}`
}

export function goster(oge, acik) {
  const deger = acik ? 'block' : 'none'
  if (oge.style.display !== deger) oge.style.display = deger
}

export function cizgiGuncelle(yol, nokta, ax, ay, lx, ly, renk, opak) {
  yol.style.display = 'block'
  nokta.style.display = 'block'
  const ortaY = ay + (ly - ay) * 0.58
  yol.setAttribute(
    'points',
    `${ax.toFixed(1)},${ay.toFixed(1)} ${ax.toFixed(1)},${ortaY.toFixed(1)} ${lx.toFixed(1)},${ly.toFixed(1)}`,
  )
  yol.setAttribute('stroke', renk)
  yol.style.opacity = opak.toFixed(2)
  nokta.setAttribute('cx', ax.toFixed(1))
  nokta.setAttribute('cy', ay.toFixed(1))
  nokta.setAttribute('fill', renk)
  nokta.style.opacity = Math.min(1, opak + 0.25).toFixed(2)
}

export function cezaIcerigi(oge, satirlar) {
  oge.textContent = ''
  satirlar.forEach((satir) => {
    const alt = document.createElement('div')
    alt.textContent = satir.metin
    alt.style.color = satir.renk
    oge.appendChild(alt)
  })
  oge.style.borderLeftColor = satirlar[0].renk
}
