import { NodeIO } from '@gltf-transform/core'
import { prune } from '@gltf-transform/functions'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const girdi = path.join(kok, 'kaynak', 'ak-47_kalashnikov_assault_rifle.glb')
const cikti = path.join(kok, 'public', 'models', 'ak47.glb')

const IDLER = [
  'receiver', 'barrel', 'rear_sight_block', 'rear_sight_leaf', 'gas_block', 'front_sight',
  'muzzle_brake', 'trigger', 'safety', 'trigger_guard', 'mag_catch', 'pistol_grip', 'stock',
  'lower_handguard', 'cleaning_rod', 'gas_tube', 'upper_handguard', 'handguard_latch', 'bolt',
  'dust_cover', 'magazine',
]

const HAZIR = {
  Bolt: 'bolt',
  Magazine: 'magazine',
  'Magazine Catch': 'mag_catch',
  'Rear Sight Leaf': 'rear_sight_leaf',
  'Safety Lever': 'safety',
  Trigger: 'trigger',
  'Handguard Latch': 'handguard_latch',
}

const SILINECEK = ['Cartridge', 'Shell Casing']

const TOLERANS = 1.5

const TABLO = [
  [144.1, 123.1, 0.0, 'gas_tube'],
  [81.5, 102.4, 0.2, 'lower_handguard'],
  [-40.6, 119.8, 0.0, 'dust_cover'],
  [-35.4, 105.0, 0.0, 'receiver'],
  [-172.3, 76.0, 0.2, 'stock'],
  [94.8, 124.1, 0.1, 'upper_handguard'],
  [230.1, 118.3, 0.0, 'front_sight'],
  [42.5, 131.6, 0.0, 'rear_sight_block'],
  [249.2, 108.9, 0.0, 'muzzle_brake'],
  [-89.3, 58.1, 0.0, 'pistol_grip'],
  [175.7, 115.8, 0.0, 'gas_block'],
  [38.5, 103.4, 0.2, 'lower_handguard'],
  [124.5, 106.3, 0.1, 'lower_handguard'],
  [124.5, 123.6, 0.1, 'upper_handguard'],
  [65.1, 124.1, 0.1, 'upper_handguard'],
  [182.8, 108.9, 0.0, 'barrel'],
  [43.7, 124.4, 0.0, 'rear_sight_block'],
  [-52.7, 80.6, 0.0, 'trigger_guard'],
  [-33.0, 83.3, 0.0, 'trigger_guard'],
  [-102.4, 118.5, 0.0, 'dust_cover'],
  [233.3, 127.8, 2.2, 'front_sight'],
  [233.3, 127.8, -2.2, 'front_sight'],
  [62.1, 123.0, 0.0, 'gas_tube'],
  [179.2, 100.6, 0.0, 'cleaning_rod'],
  [-116.4, 109.0, 0.2, 'stock'],
  [-112.3, 85.4, 0.2, 'stock'],
  [-84.4, 86.2, -0.1, 'pistol_grip'],
]

const BODY_PARCALARI = [
  'receiver', 'dust_cover', 'stock', 'pistol_grip', 'trigger_guard', 'lower_handguard',
  'upper_handguard', 'gas_tube', 'rear_sight_block', 'barrel', 'gas_block', 'front_sight',
  'muzzle_brake', 'cleaning_rod',
]

function hata(mesaj) {
  console.error('HATA: ' + mesaj)
  process.exit(1)
}

function ucgenSayisi(mesh) {
  let toplam = 0
  for (const p of mesh.listPrimitives()) {
    const idx = p.getIndices()
    toplam += idx ? idx.getCount() / 3 : p.getAttribute('POSITION').getCount() / 3
  }
  return toplam
}

function adalariBul(prim, m) {
  const poz = prim.getAttribute('POSITION')
  const nv = poz.getCount()
  const idx = prim.getIndices()
  const nt = idx ? idx.getCount() / 3 : nv / 3
  const ucgen = new Uint32Array(nt * 3)
  if (idx) {
    const arr = idx.getArray()
    for (let i = 0; i < nt * 3; i++) ucgen[i] = arr[i]
  } else {
    for (let i = 0; i < nt * 3; i++) ucgen[i] = i
  }
  const par = new Int32Array(nv)
  for (let i = 0; i < nv; i++) par[i] = i
  const bul = (i) => {
    while (par[i] !== i) {
      par[i] = par[par[i]]
      i = par[i]
    }
    return i
  }
  const birlestir = (a, b) => {
    a = bul(a)
    b = bul(b)
    if (a !== b) par[a] = b
  }
  const pa = poz.getArray()
  const goruldu = new Map()
  for (let i = 0; i < nv; i++) {
    const k = `${pa[i * 3].toFixed(5)},${pa[i * 3 + 1].toFixed(5)},${pa[i * 3 + 2].toFixed(5)}`
    if (goruldu.has(k)) birlestir(i, goruldu.get(k))
    else goruldu.set(k, i)
  }
  for (let t = 0; t < nt; t++) {
    birlestir(ucgen[t * 3], ucgen[t * 3 + 1])
    birlestir(ucgen[t * 3 + 1], ucgen[t * 3 + 2])
  }
  const gruplar = new Map()
  for (let t = 0; t < nt; t++) {
    const kokV = bul(ucgen[t * 3])
    let g = gruplar.get(kokV)
    if (!g) {
      g = { ucgenler: [], min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }
      gruplar.set(kokV, g)
    }
    g.ucgenler.push(t)
    for (let k = 0; k < 3; k++) {
      const v = ucgen[t * 3 + k]
      const x = pa[v * 3]
      const y = pa[v * 3 + 1]
      const z = pa[v * 3 + 2]
      const w = [
        m[0] * x + m[4] * y + m[8] * z + m[12],
        m[1] * x + m[5] * y + m[9] * z + m[13],
        m[2] * x + m[6] * y + m[10] * z + m[14],
      ]
      for (let a = 0; a < 3; a++) {
        g.min[a] = Math.min(g.min[a], w[a])
        g.max[a] = Math.max(g.max[a], w[a])
      }
    }
  }
  const adalar = [...gruplar.values()]
  for (const g of adalar) g.merkez = g.min.map((v, a) => (v + g.max[a]) / 2)
  return { adalar, ucgen }
}

function kutuUzaklik(p, g) {
  let s = 0
  for (let a = 0; a < 3; a++) {
    const d = Math.max(g.min[a] - p[a], 0, p[a] - g.max[a])
    s += d * d
  }
  return Math.sqrt(s)
}

function kutuHacim(g) {
  return (g.max[0] - g.min[0]) * (g.max[1] - g.min[1]) * (g.max[2] - g.min[2])
}

function yeniPrimitive(doc, kaynak, ucgen, ucgenListesi) {
  const eski2yeni = new Map()
  const sirali = []
  const yeniIdx = []
  for (const t of ucgenListesi) {
    for (let k = 0; k < 3; k++) {
      const v = ucgen[t * 3 + k]
      let n = eski2yeni.get(v)
      if (n === undefined) {
        n = sirali.length
        eski2yeni.set(v, n)
        sirali.push(v)
      }
      yeniIdx.push(n)
    }
  }
  const prim = doc.createPrimitive().setMode(kaynak.getMode()).setMaterial(kaynak.getMaterial())
  for (const sem of kaynak.listSemantics()) {
    const acc = kaynak.getAttribute(sem)
    const boyut = acc.getElementSize()
    const eskiDizi = acc.getArray()
    const yeniDizi = new eskiDizi.constructor(sirali.length * boyut)
    for (let i = 0; i < sirali.length; i++) {
      for (let c = 0; c < boyut; c++) yeniDizi[i * boyut + c] = eskiDizi[sirali[i] * boyut + c]
    }
    const yeniAcc = doc
      .createAccessor()
      .setType(acc.getType())
      .setArray(yeniDizi)
      .setNormalized(acc.getNormalized())
    prim.setAttribute(sem, yeniAcc)
  }
  const IdxTip = sirali.length > 65535 ? Uint32Array : Uint16Array
  prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(new IdxTip(yeniIdx)))
  return prim
}

const io = new NodeIO()
const doc = await io.read(girdi)
const root = doc.getRoot()

const duguMap = (ad) => root.listNodes().filter((n) => n.getName() === ad)

const body = root.listNodes().filter((n) => n.getMesh() && n.getName().startsWith('AK47 Body'))
if (body.length !== 1) hata(`AK47 Body mesh dugumu sayisi: ${body.length}`)
const bodyNode = body[0]
const bodyMesh = bodyNode.getMesh()
const dunya = bodyNode.getWorldMatrix()

const kullanilan = TABLO.map(() => false)
const tumAdalar = []

for (const prim of bodyMesh.listPrimitives()) {
  const { adalar, ucgen } = adalariBul(prim, dunya)
  const kayitlar = adalar.map((g) => ({ prim, ucgen, g, parca: null }))
  kayitlar.sort((a, b) => b.g.ucgenler.length - a.g.ucgenler.length)
  for (const k of kayitlar) {
    let en = -1
    let enD = Infinity
    TABLO.forEach((s, i) => {
      if (kullanilan[i]) return
      const dx = Math.abs(k.g.merkez[0] - s[0])
      const dy = Math.abs(k.g.merkez[1] - s[1])
      const dz = Math.abs(k.g.merkez[2] - s[2])
      if (dx <= TOLERANS && dy <= TOLERANS && dz <= TOLERANS) {
        const d = dx * dx + dy * dy + dz * dz
        if (d < enD) {
          enD = d
          en = i
        }
      }
    })
    if (en >= 0) {
      kullanilan[en] = true
      k.parca = TABLO[en][3]
    }
    tumAdalar.push(k)
  }
}

console.log(`ada sayisi: ${tumAdalar.length}`)

const eslenmis = tumAdalar.filter((k) => k.parca)
const kalan = tumAdalar.filter((k) => !k.parca)
if (eslenmis.length !== TABLO.length) {
  const bos = TABLO.filter((_, i) => !kullanilan[i]).map((s) => s.slice(0, 3).join(','))
  hata(`tablo eslesmesi ${eslenmis.length}/${TABLO.length}; eslesmeyen satirlar: ${bos.join(' | ')}`)
}

const eslenmeyen = []
for (const k of kalan) {
  let enK = null
  let enD = Infinity
  let enH = Infinity
  for (const e of eslenmis) {
    const d = kutuUzaklik(k.g.merkez, e.g)
    const h = kutuHacim(e.g)
    if (d < enD - 1e-9 || (Math.abs(d - enD) <= 1e-9 && h < enH)) {
      enD = d
      enH = h
      enK = e
    }
  }
  if (!enK) {
    eslenmeyen.push(k)
    continue
  }
  k.parca = enK.parca
}

if (eslenmeyen.length) hata(`eslenemeyen ada sayisi: ${eslenmeyen.length}`)

const bodyEbeveyn = bodyNode.listParents().find((p) => p.propertyType === 'Node' || p.propertyType === 'Scene')
const yerelT = bodyNode.getTranslation()
const yerelR = bodyNode.getRotation()
const yerelS = bodyNode.getScale()

for (const id of BODY_PARCALARI) {
  const mesh = doc.createMesh(id)
  const primSet = new Map()
  for (const k of tumAdalar) {
    if (k.parca !== id) continue
    if (!primSet.has(k.prim)) primSet.set(k.prim, { ucgen: k.ucgen, liste: [] })
    primSet.get(k.prim).liste.push(...k.g.ucgenler)
  }
  if (primSet.size === 0) hata(`parca bos: ${id}`)
  for (const [kaynakPrim, { ucgen, liste }] of primSet) {
    liste.sort((a, b) => a - b)
    mesh.addPrimitive(yeniPrimitive(doc, kaynakPrim, ucgen, liste))
  }
  const dugum = doc
    .createNode(id)
    .setMesh(mesh)
    .setTranslation(yerelT)
    .setRotation(yerelR)
    .setScale(yerelS)
  bodyEbeveyn.addChild(dugum)
}

bodyEbeveyn.removeChild(bodyNode)
bodyNode.dispose()

for (const [ad, id] of Object.entries(HAZIR)) {
  const bulunan = duguMap(ad)
  if (bulunan.length !== 1) hata(`hazir dugum sayisi (${ad}): ${bulunan.length}`)
  bulunan[0].setName(id)
}

for (const ad of SILINECEK) {
  const bulunan = duguMap(ad)
  if (bulunan.length === 0) hata(`silinecek dugum yok: ${ad}`)
  for (const n of bulunan) {
    const hepsi = []
    n.traverse((x) => hepsi.push(x))
    for (const x of hepsi.reverse()) x.dispose()
  }
}

await doc.transform(prune())

fs.mkdirSync(path.dirname(cikti), { recursive: true })
await io.write(cikti, doc)

const kontrol = await io.read(cikti)
const idKume = new Set(IDLER)
const idDugumler = kontrol.getRoot().listNodes().filter((n) => idKume.has(n.getName()))
const adlar = idDugumler.map((n) => n.getName())
if (idDugumler.length !== 21) hata(`id dugum sayisi ${idDugumler.length}, beklenen 21`)
if (new Set(adlar).size !== 21) hata('id adlari tekil degil')
const eksik = IDLER.filter((i) => !adlar.includes(i))
if (eksik.length) hata('eksik: ' + eksik.join(','))

const satir = IDLER.map((id) => {
  const dugum = idDugumler.find((n) => n.getName() === id)
  let t = 0
  dugum.traverse((x) => {
    if (x.getMesh()) t += ucgenSayisi(x.getMesh())
  })
  return `${id}=${t}`
})
console.log('ucgen: ' + satir.join(' '))
console.log('tamam: ' + cikti)
