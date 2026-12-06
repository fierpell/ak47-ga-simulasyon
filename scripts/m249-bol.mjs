import { NodeIO } from '@gltf-transform/core'
import { prune } from '@gltf-transform/functions'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const girdiKaynak = path.join(kok, 'kaynak', 'm249__diy_builds_2.glb')
const girdiKok = path.join(kok, 'm249__diy_builds_2.glb')
const girdi = fs.existsSync(girdiKaynak) ? girdiKaynak : girdiKok
const dokuKlasor = process.argv[2] || ''
const cikti = path.join(kok, 'public', 'models', 'm249.glb')

const IDLER = [
  'receiver',
  'stock_tube',
  'recoil_spring',
  'stock_frame',
  'buttpad',
  'barrel',
  'gas_regulator',
  'gas_block',
  'front_sight',
  'suppressor',
  'heat_shield',
  'bottom_rail',
  'left_rail',
  'right_rail',
  'foregrip',
  'bipod_mount',
  'bipod_left',
  'bipod_right',
  'feed_tray',
  'feed_cover',
  'carry_handle',
  'holo_sight',
  'magnifier',
  'ammo_box',
]

const TOLERANS = 3.0

const TABLO = [
  [-9.9, 115.4, -5.6, 'receiver'],
  [-100.3, 125.2, -2.0, 'receiver'],
  [-84.3, 121.5, -6.2, 'receiver'],
  [-162.5, 151.8, 0.4, 'stock_tube'],
  [-207.6, 151.0, 0.2, 'stock_tube'],
  [-140.3, 134.5, -0.1, 'stock_tube'],
  [-147.0, 140.8, -2.8, 'stock_tube'],
  [-147.0, 140.8, 3.3, 'stock_tube'],
  [-178.0, 130.4, 0.6, 'recoil_spring'],
  [-157.7, 132.0, 0.3, 'recoil_spring'],
  [-206.1, 129.8, 0.2, 'stock_frame'],
  [-228.3, 117.6, 0.1, 'stock_frame'],
  [-226.4, 119.2, 0.1, 'stock_frame'],
  [-205.3, 133.8, 0.6, 'stock_frame'],
  [-205.4, 129.8, 4.3, 'stock_frame'],
  [-215.7, 133.8, 0.1, 'stock_frame'],
  [-224.0, 134.1, 0.1, 'stock_frame'],
  [-203.1, 129.0, -0.1, 'stock_frame'],
  [-228.2, 126.8, 9.1, 'stock_frame'],
  [-240.4, 131.0, 0.4, 'buttpad'],
  [91.5, 152.4, 1.1, 'barrel'],
  [97.6, 158.4, 0.7, 'barrel'],
  [159.0, 153.4, 1.9, 'barrel'],
  [23.2, 157.8, 5.6, 'barrel'],
  [11.9, 159.9, -6.7, 'barrel'],
  [-0.2, 165.5, -1.9, 'barrel'],
  [10.4, 166.7, -5.1, 'barrel'],
  [116.8, 150.1, -10.6, 'barrel'],
  [74.9, 160.3, 0.7, 'heat_shield'],
  [96.9, 126.6, 0.7, 'gas_regulator'],
  [154.5, 137.7, 1.7, 'gas_regulator'],
  [140.2, 137.7, 0.7, 'gas_regulator'],
  [141.8, 138.0, 1.1, 'gas_regulator'],
  [154.4, 139.7, -3.1, 'gas_regulator'],
  [154.4, 139.5, 6.7, 'gas_regulator'],
  [161.9, 152.7, 2.1, 'gas_block'],
  [153.9, 179.1, 2.1, 'front_sight'],
  [154.4, 167.5, 2.1, 'front_sight'],
  [210.5, 154.3, 1.5, 'suppressor'],
  [46.9, 110.2, 0.4, 'bottom_rail'],
  [44.0, 122.4, -15.5, 'left_rail'],
  [44.1, 124.7, 15.0, 'right_rail'],
  [60.1, 77.9, 0.8, 'foregrip'],
  [62.8, 103.4, 0.8, 'foregrip'],
  [64.9, 103.0, 0.4, 'foregrip'],
  [127.9, 131.2, 0.7, 'bipod_mount'],
  [132.7, 117.9, 0.5, 'bipod_mount'],
  [121.9, 126.6, 1.9, 'bipod_mount'],
  [131.3, 58.7, -33.5, 'bipod_left'],
  [131.6, 58.8, 33.6, 'bipod_right'],
  [-23.5, 151.2, 17.5, 'feed_tray'],
  [-17.5, 139.0, 12.1, 'feed_tray'],
  [-64.6, 163.1, -2.7, 'feed_cover'],
  [-62.2, 170.4, 0.1, 'feed_cover'],
  [-51.5, 172.8, 8.4, 'feed_cover'],
  [-39.1, 173.1, 9.2, 'feed_cover'],
  [-64.3, 172.7, 9.2, 'feed_cover'],
  [-80.0, 172.8, 8.3, 'feed_cover'],
  [-18.9, 164.9, 15.7, 'feed_cover'],
  [-70.2, 163.2, 11.8, 'feed_cover'],
  [-83.8, 160.7, 11.7, 'feed_cover'],
  [-55.2, 162.9, 12.7, 'feed_cover'],
  [-86.5, 161.8, 12.6, 'feed_cover'],
  [34.6, 183.5, 26.4, 'carry_handle'],
  [15.1, 194.4, 32.3, 'carry_handle'],
  [-39.8, 198.3, -0.5, 'holo_sight'],
  [-40.7, 178.0, 0.3, 'holo_sight'],
  [-27.6, 197.0, 11.1, 'holo_sight'],
  [-34.3, 184.7, 0.5, 'holo_sight'],
  [-49.9, 197.0, 10.7, 'holo_sight'],
  [-56.0, 197.1, -11.8, 'holo_sight'],
  [-45.8, 205.9, 0.1, 'holo_sight'],
  [-42.2, 205.0, 0.5, 'holo_sight'],
  [-49.3, 205.4, 0.1, 'holo_sight'],
  [-80.3, 185.4, 5.2, 'magnifier'],
  [-88.2, 189.6, 0.3, 'magnifier'],
  [-82.0, 172.1, -12.0, 'magnifier'],
  [-88.5, 171.8, -12.4, 'magnifier'],
  [-80.1, 175.0, -7.3, 'magnifier'],
  [-96.2, 185.6, 0.1, 'magnifier'],
  [-110.4, 173.7, 0.3, 'magnifier'],
  [-109.2, 172.0, 0.2, 'magnifier'],
  [-110.0, 173.5, 0.3, 'magnifier'],
  [-122.3, 185.4, 0.1, 'magnifier'],
  [-121.4, 185.3, 0.1, 'magnifier'],
  [-111.2, 185.5, 0.1, 'magnifier'],
  [-94.8, 176.3, 0.5, 'magnifier'],
  [-95.0, 186.2, 9.4, 'magnifier'],
  [-79.5, 186.1, 0.2, 'magnifier'],
  [-79.1, 186.1, 0.2, 'magnifier'],
  [-21.6, 89.6, -3.1, 'ammo_box'],
  [-22.7, 124.3, -12.4, 'ammo_box'],
  [-22.2, 123.8, -32.1, 'ammo_box'],
]

const CAM_MERKEZLER = [
  [-121.4, 185.3, 0.1],
  [-79.5, 186.1, 0.2],
  [-79.1, 186.1, 0.2],
  [-42.2, 205.0, 0.5],
  [-49.3, 205.4, 0.1],
]

const NISANGAH_MERKEZLER = [
  [-45.8, 205.9, 0.1],
  [-45.9, 205.9, 0.1],
]

function hata(mesaj) {
  console.error('HATA: ' + mesaj)
  process.exit(1)
}

function yakinMi(c, liste, tol = 0.8) {
  return liste.some(([x, y, z]) => Math.abs(c[0] - x) <= tol && Math.abs(c[1] - y) <= tol && Math.abs(c[2] - z) <= tol)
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

function adalariCikar(prim, m, matAd) {
  const poz = prim.getAttribute('POSITION')
  const pa = poz.getArray()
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
  const goruldu = new Map()
  for (let i = 0; i < nv; i++) {
    const k = `${pa[i * 3]},${pa[i * 3 + 1]},${pa[i * 3 + 2]}`
    if (goruldu.has(k)) birlestir(i, goruldu.get(k))
    else goruldu.set(k, i)
  }
  for (let t = 0; t < nt; t++) {
    birlestir(ucgen[t * 3], ucgen[t * 3 + 1])
    birlestir(ucgen[t * 3 + 1], ucgen[t * 3 + 2])
  }
  const hamPos = new Float32Array(nv * 3)
  for (let i = 0; i < nv; i++) {
    const x = pa[i * 3]
    const y = pa[i * 3 + 1]
    const z = pa[i * 3 + 2]
    hamPos[i * 3] = -(m[0] * x + m[4] * y + m[8] * z + m[12])
    hamPos[i * 3 + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]
    hamPos[i * 3 + 2] = -(m[2] * x + m[6] * y + m[10] * z + m[14])
  }
  const normAcc = prim.getAttribute('NORMAL')
  const hamNorm = normAcc ? new Float32Array(nv * 3) : null
  if (normAcc) {
    const na = normAcc.getArray()
    for (let i = 0; i < nv; i++) {
      const nx = na[i * 3]
      const ny = na[i * 3 + 1]
      const nz = na[i * 3 + 2]
      const wx = -(m[0] * nx + m[4] * ny + m[8] * nz)
      const wy = m[1] * nx + m[5] * ny + m[9] * nz
      const wz = -(m[2] * nx + m[6] * ny + m[10] * nz)
      const len = Math.hypot(wx, wy, wz) || 1
      hamNorm[i * 3] = wx / len
      hamNorm[i * 3 + 1] = wy / len
      hamNorm[i * 3 + 2] = wz / len
    }
  }
  const uvAcc = prim.getAttribute('TEXCOORD_0')
  const hamUv = uvAcc ? uvAcc.getArray() : null

  const gruplar = new Map()
  for (let t = 0; t < nt; t++) {
    const r = bul(ucgen[t * 3])
    let g = gruplar.get(r)
    if (!g) {
      g = {
        ucgenler: [],
        ucgen,
        hamPos,
        hamNorm,
        hamUv,
        matAd,
        min: [Infinity, Infinity, Infinity],
        max: [-Infinity, -Infinity, -Infinity],
        parca: null,
        materyalTur: 'body',
      }
      gruplar.set(r, g)
    }
    g.ucgenler.push(t)
    for (let k = 0; k < 3; k++) {
      const v = ucgen[t * 3 + k]
      for (let a = 0; a < 3; a++) {
        const val = hamPos[v * 3 + a]
        if (val < g.min[a]) g.min[a] = val
        if (val > g.max[a]) g.max[a] = val
      }
    }
  }
  return [...gruplar.values()]
}

function bolgeKurali(g) {
  const [x, y, z] = g.merkez
  const [sx] = g.boyut
  if (x >= -196 && x <= -155 && y >= 125 && y <= 137 && Math.abs(z) <= 8 && sx <= 3.5) {
    return 'recoil_spring'
  }
  if (x < -232) return 'buttpad'
  if (x <= -194 && x >= -232 && y <= 145) return 'stock_frame'
  if (y >= 175 && x <= -71 && x >= -132) return 'magnifier'
  if (y >= 176 && x > -71 && x <= -14 && Math.abs(z) <= 20) return 'holo_sight'
  if (x >= 10 && x <= 78 && y >= 116 && y <= 132 && z >= 12) return 'right_rail'
  if (x >= 10 && x <= 78 && y >= 116 && y <= 132 && z <= -12) return 'left_rail'
  return null
}

function birlesikPrimitiveOlustur(hedefDoc, adalar, materyal, donusum) {
  const { cx, by, cz, olcek } = donusum
  const pozListe = []
  const normListe = []
  const uvListe = []
  const idxListe = []
  let vOfset = 0

  for (const g of adalar) {
    const yerelMap = new Map()
    for (const t of g.ucgenler) {
      for (let k = 0; k < 3; k++) {
        const v = g.ucgen[t * 3 + k]
        let yeni = yerelMap.get(v)
        if (yeni === undefined) {
          yeni = vOfset++
          yerelMap.set(v, yeni)
          pozListe.push(
            (g.hamPos[v * 3] - cx) * olcek,
            (g.hamPos[v * 3 + 1] - by) * olcek,
            (g.hamPos[v * 3 + 2] - cz) * olcek,
          )
          if (g.hamNorm) {
            normListe.push(g.hamNorm[v * 3], g.hamNorm[v * 3 + 1], g.hamNorm[v * 3 + 2])
          } else {
            normListe.push(0, 1, 0)
          }
          if (g.hamUv) {
            uvListe.push(g.hamUv[v * 2], g.hamUv[v * 2 + 1])
          } else {
            uvListe.push(0, 0)
          }
        }
        idxListe.push(yeni)
      }
    }
  }

  const prim = hedefDoc.createPrimitive().setMaterial(materyal)
  const buf = hedefDoc.getRoot().listBuffers()[0]
  prim.setAttribute('POSITION', hedefDoc.createAccessor().setType('VEC3').setArray(new Float32Array(pozListe)).setBuffer(buf))
  prim.setAttribute('NORMAL', hedefDoc.createAccessor().setType('VEC3').setArray(new Float32Array(normListe)).setBuffer(buf))
  prim.setAttribute('TEXCOORD_0', hedefDoc.createAccessor().setType('VEC2').setArray(new Float32Array(uvListe)).setBuffer(buf))
  const IdxTip = vOfset > 65535 ? Uint32Array : Uint16Array
  prim.setIndices(hedefDoc.createAccessor().setType('SCALAR').setArray(new IdxTip(idxListe)).setBuffer(buf))
  return prim
}

if (!fs.existsSync(girdi)) hata('Kaynak GLB bulunamadi: ' + girdi)

const io = new NodeIO()
const kaynakDoc = await io.read(girdi)
const kaynakRoot = kaynakDoc.getRoot()
const mod2 = kaynakRoot.listNodes().find((n) => n.getName() === 'm249_diy_mod_2')
if (!mod2) hata('m249_diy_mod_2 dugumu bulunamadi')

const hamAdalar = []
for (const cocuk of mod2.listChildren()) {
  const mesh = cocuk.getMesh()
  if (!mesh) continue
  const m = cocuk.getWorldMatrix()
  for (const prim of mesh.listPrimitives()) {
    const matAd = prim.getMaterial()?.getName() || ''
    hamAdalar.push(...adalariCikar(prim, m, matAd))
  }
}

const gMin = [Infinity, Infinity, Infinity]
const gMax = [-Infinity, -Infinity, -Infinity]
for (const g of hamAdalar) {
  for (let a = 0; a < 3; a++) {
    gMin[a] = Math.min(gMin[a], g.min[a])
    gMax[a] = Math.max(gMax[a], g.max[a])
  }
}
const cx = (gMin[0] + gMax[0]) / 2
const by = gMin[1]
const cz = (gMin[2] + gMax[2]) / 2
const olcek = 500 / (gMax[0] - gMin[0])
const donusum = { cx, by, cz, olcek }

for (const g of hamAdalar) {
  g.min = [(g.min[0] - cx) * olcek, (g.min[1] - by) * olcek, (g.min[2] - cz) * olcek]
  g.max = [(g.max[0] - cx) * olcek, (g.max[1] - by) * olcek, (g.max[2] - cz) * olcek]
  g.merkez = g.min.map((v, a) => (v + g.max[a]) / 2)
  g.boyut = g.max.map((v, a) => g.max[a] - g.min[a])
  if (g.matAd === 'm249_diy_2_2' || (g.ucgenler.length <= 40 && yakinMi(g.merkez, CAM_MERKEZLER, 1.0))) {
    g.materyalTur = 'glass'
  } else if (g.ucgenler.length <= 90 && yakinMi(g.merkez, NISANGAH_MERKEZLER, 0.8)) {
    g.materyalTur = 'reticle'
  }
}

hamAdalar.sort((a, b) => b.ucgenler.length - a.ucgenler.length)

const kullanilan = TABLO.map(() => false)
for (const g of hamAdalar) {
  let en = -1
  let enD = Infinity
  TABLO.forEach((s, i) => {
    if (kullanilan[i]) return
    const dx = Math.abs(g.merkez[0] - s[0])
    const dy = Math.abs(g.merkez[1] - s[1])
    const dz = Math.abs(g.merkez[2] - s[2])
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
    g.parca = TABLO[en][3]
  }
}

const eslenmeyenTablo = TABLO.filter((_, i) => !kullanilan[i])
if (eslenmeyenTablo.length) {
  console.warn('Uyari eslesmeyen tablo satirlari:', eslenmeyenTablo.length, eslenmeyenTablo.slice(0, 5))
}

for (const g of hamAdalar) {
  if (g.parca) continue
  const k = bolgeKurali(g)
  if (k) g.parca = k
}

const eslenmis = hamAdalar.filter((g) => g.parca)
for (const g of hamAdalar) {
  if (g.parca) continue
  let enK = null
  let enD = Infinity
  let enH = Infinity
  for (const e of eslenmis) {
    const d = kutuUzaklik(g.merkez, e)
    const h = kutuHacim(e)
    if (d < enD - 1e-9 || (Math.abs(d - enD) <= 1e-9 && h < enH)) {
      enD = d
      enH = h
      enK = e
    }
  }
  if (!enK) hata('Ada eslenemedi: ' + g.merkez.join(','))
  g.parca = enK.parca
}

const { Document } = await import('@gltf-transform/core')
const hedefDoc = new Document()
const hedefRoot = hedefDoc.getRoot()
hedefRoot.getAsset().extras = {
  title: 'M249 SAW (DIY builds 2 - mod 2)',
  author: 'Nortenko Dmytro (https://sketchfab.com/leondp)',
  license: 'CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)',
  source: 'https://sketchfab.com/3d-models/m249-diy-builds-2-c489c3bf18ee487186469cca48b56c82',
}
hedefDoc.createBuffer('m249_buf')
const sahne = hedefDoc.createScene('M249_SAW')
const kokDugum = hedefDoc.createNode('M249_Root')
sahne.addChild(kokDugum)

const kaynakDokular = kaynakRoot.listTextures()
const dokuYukle = (dosyaAdi, mime, yedekIndeks) => {
  const yol = dokuKlasor ? path.join(dokuKlasor, dosyaAdi) : ''
  if (yol && fs.existsSync(yol)) {
    return hedefDoc.createTexture(dosyaAdi).setMimeType(mime).setImage(new Uint8Array(fs.readFileSync(yol)))
  }
  const yd = kaynakDokular[yedekIndeks]
  return hedefDoc.createTexture(dosyaAdi).setMimeType(yd.getMimeType()).setImage(yd.getImage())
}

const bazTex = dokuYukle('base_4k.jpg', 'image/jpeg', 0)
const mrTex = dokuYukle('mr_2k.jpg', 'image/jpeg', 1)
const normTex = dokuYukle('norm_4k.jpg', 'image/jpeg', 3)

const govdeMat = hedefDoc
  .createMaterial('m249_body')
  .setAlphaMode('OPAQUE')
  .setDoubleSided(true)
  .setBaseColorFactor([1, 1, 1, 1])
  .setMetallicFactor(1)
  .setRoughnessFactor(1)
  .setBaseColorTexture(bazTex)
  .setMetallicRoughnessTexture(mrTex)
  .setOcclusionTexture(mrTex)
  .setOcclusionStrength(0.9)
  .setNormalTexture(normTex)
  .setNormalScale(1.1)

const camMat = hedefDoc
  .createMaterial('m249_optic_glass')
  .setAlphaMode('BLEND')
  .setDoubleSided(true)
  .setBaseColorFactor([0.48, 0.9, 0.86, 0.24])
  .setMetallicFactor(0.18)
  .setRoughnessFactor(0.06)

const nisangahMat = hedefDoc
  .createMaterial('m249_reticle')
  .setAlphaMode('OPAQUE')
  .setDoubleSided(true)
  .setBaseColorFactor([1, 0.3, 0.12, 1])
  .setEmissiveFactor([1, 0.28, 0.1])
  .setMetallicFactor(0)
  .setRoughnessFactor(0.2)

const matMap = { body: govdeMat, glass: camMat, reticle: nisangahMat }

const ozet = []
for (const id of IDLER) {
  const grup = hamAdalar.filter((g) => g.parca === id)
  if (!grup.length) hata('Bos parca: ' + id)
  const mesh = hedefDoc.createMesh(id)
  for (const tur of ['body', 'glass', 'reticle']) {
    const alt = grup.filter((g) => g.materyalTur === tur)
    if (!alt.length) continue
    mesh.addPrimitive(birlesikPrimitiveOlustur(hedefDoc, alt, matMap[tur], donusum))
  }
  const dugum = hedefDoc.createNode(id).setMesh(mesh)
  kokDugum.addChild(dugum)
  const tSayi = grup.reduce((s, g) => s + g.ucgenler.length, 0)
  ozet.push(`${id}=${tSayi}(${grup.length})`)
}

await hedefDoc.transform(prune())
fs.mkdirSync(path.dirname(cikti), { recursive: true })
await io.write(cikti, hedefDoc)

const stat = fs.statSync(cikti)
console.log(`ADALAR=${hamAdalar.length} PARCALAR=${IDLER.length} CAM=${hamAdalar.filter((g) => g.materyalTur === 'glass').length} NISANGAH=${hamAdalar.filter((g) => g.materyalTur === 'reticle').length}`)
console.log(`BOYUT=${(stat.size / (1024 * 1024)).toFixed(2)} MB -> ${cikti}`)
console.log(ozet.join(' | '))
