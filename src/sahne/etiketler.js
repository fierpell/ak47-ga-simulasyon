const TEMEL = 'position:absolute;left:0;top:0;pointer-events:none;will-change:transform,opacity;display:none;'
const YAZI = "font-family:'DM Sans',system-ui,sans-serif;"

export const PIRINC = '#c8a24a'

export function katmanKur(kok, parcalar) {
  const rozetler = parcalar.map(() => {
    const oge = document.createElement('div')
    oge.style.cssText =
      TEMEL +
      YAZI +
      'width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;text-align:center;' +
      'font-weight:700;font-size:10px;line-height:18px;letter-spacing:0;' +
      'box-shadow:0 0 0 1.5px rgba(7,11,10,0.9),0 2px 6px rgba(0,0,0,0.55);'
    kok.appendChild(oge)
    return oge
  })

  const ipucu = document.createElement('div')
  ipucu.style.cssText =
    TEMEL +
    YAZI +
    'white-space:nowrap;padding:4px 9px;border-radius:5px;font-weight:600;font-size:12px;' +
    'background:rgba(7,11,10,0.88);color:#e6efe9;border:1px solid #22302b;' +
    'box-shadow:0 4px 14px rgba(0,0,0,0.5);'
  kok.appendChild(ipucu)

  const cezalar = Array.from({ length: 4 }, () => {
    const oge = document.createElement('div')
    oge.style.cssText =
      TEMEL +
      YAZI +
      'white-space:nowrap;padding:5px 10px;border-radius:6px;font-weight:700;font-size:12px;line-height:1.35;' +
      'background:rgba(7,11,10,0.9);color:#e6efe9;border:1px solid #22302b;' +
      'box-shadow:0 6px 18px rgba(0,0,0,0.55);'
    kok.appendChild(oge)
    return oge
  })

  const temizle = () => {
    ;[...rozetler, ipucu, ...cezalar].forEach((oge) => oge.remove())
  }

  return { rozetler, ipucu, cezalar, temizle }
}

export function konumla(oge, x, y, ek = '') {
  oge.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${ek}`
}

export function goster(oge, acik) {
  const deger = acik ? 'block' : 'none'
  if (oge.style.display !== deger) oge.style.display = deger
}

export function cezaIcerigi(oge, satirlar) {
  oge.textContent = ''
  satirlar.forEach((satir) => {
    const alt = document.createElement('div')
    alt.textContent = satir.metin
    alt.style.color = satir.renk
    oge.appendChild(alt)
  })
  oge.style.borderLeft = `3px solid ${satirlar[0].renk}`
}
