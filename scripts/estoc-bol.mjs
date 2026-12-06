import { Document, NodeIO } from '@gltf-transform/core'
import { prune } from '@gltf-transform/functions'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const girdiKaynak = path.join(kok, 'kaynak', 'silver_strike_estoc.glb')
const girdiKok = path.join(kok, 'silver_strike_estoc.glb')
const girdi = fs.existsSync(girdiKaynak) ? girdiKaynak : girdiKok
const dokuKlasor = process.argv[2] || ''
const cikti = path.join(kok, 'public', 'models', 'estoc.glb')

const GRUPLAR = {
  receiver: ['Receiver', 'Receiver_Part.01', 'Cube.010', 'Cylinder.001', 'Cylinder.366', 'Cube.157', 'Cylinder.026', 'Cube.093'],
  trigger: ['Cube.145'],
  safety: ['Cylinder.057'],
  mag_catch: ['Cube.097', 'Cube.094', 'Cube.043', 'Cube.155'],
  pistol_grip: ['Low'],
  bolt_carrier: ['Cylinder.295', 'Cylinder.045'],
  charging_handle: ['Cube.064', 'Cube.004', 'Rail_Screws.001', 'Rail_Screws'],
  forward_assist: ['ForwardAssistPlunger'],
  dust_cover: ['EjectionPort_Cover', 'EjectionPort_Cover_Spring', 'RetainingCover'],
  side_latch: ['Receiver_Part.02', 'Receiver_Part.02_Spring', 'Receiver_Part.04', 'Receiver_Part.04_Spring', 'Receiver_Part.04_Screws'],
  barrel: ['Cylinder.033', 'Receiver_Part.03', 'Cylinder.039'],
  gas_piston: ['Cylinder.298', 'Cylinder.442'],
  gas_block: ['Cylinder.297', 'Cylinder.299'],
  handguard: ['Handguard', 'Cube.136', 'Cube.125', 'Cylinder.063', 'Cylinder.061'],
  muzzle_collar: ['Cylinder.073', 'Cylinder.004', 'Cylinder.064'],
  suppressor: ['Cylinder.072', 'Cylinder.003'],
  stock_hinge: ['01', '02', '03', '04', 'Cylinder.007', 'Cylinder.010'],
  buffer_tube: ['Cylinder.005'],
  stock_body: ['Cylinder.012', 'Cube.003', 'Cylinder.002', 'Cylinder.017'],
  buttpad: ['Cylinder.011', 'Cylinder.013', 'Cylinder.009'],
  optic_mount: ['Sight_RailFixation.002', 'Sight_RailFixation_Clamp'],
  red_dot: [
    'Sight_Body.002',
    'Sight_Tube',
    'Glass',
    'Sight_Wheel_Small_Top',
    'Sight_Wheel_Small_Side',
    'Sight_Wheel_Big_Side',
    'Sight_Body_WheelsFixation',
    'Sight_Body_Button',
    'Buttons',
  ],
  mag_ammo: ['Bullets', 'MagTop'],
  mag_body: ['MagBody', 'MagBottom', 'Cube.122'],
}

const AD_TO_PARCA = new Map()
for (const [id, liste] of Object.entries(GRUPLAR)) {
  for (const ad of liste) {
    if (AD_TO_PARCA.has(ad)) {
      console.error('HATA: Cift atanan mesh:', ad)
      process.exit(1)
    }
    AD_TO_PARCA.set(ad, id)
  }
}

function hata(mesaj) {
  console.error('HATA: ' + mesaj)
  process.exit(1)
}

function birlesikPrimitive(hedefDoc, kayitlar, materyal, donusum) {
  const { cx, by, cz, olcek } = donusum
  let topV = 0
  let topI = 0
  for (const { prim } of kayitlar) {
    const nv = prim.getAttribute('POSITION').getCount()
    const idx = prim.getIndices()
    topV += nv
    topI += idx ? idx.getCount() : nv
  }
  const posArr = new Float32Array(topV * 3)
  const normArr = new Float32Array(topV * 3)
  const uvArr = new Float32Array(topV * 2)
  const IdxTip = topV > 65535 ? Uint32Array : Uint16Array
  const idxArr = new IdxTip(topI)

  let vOff = 0
  let iOff = 0
  for (const { prim } of kayitlar) {
    const pa = prim.getAttribute('POSITION').getArray()
    const nv = prim.getAttribute('POSITION').getCount()
    const na = prim.getAttribute('NORMAL')?.getArray() || null
    const ua = prim.getAttribute('TEXCOORD_0')?.getArray() || null
    for (let i = 0; i < nv; i++) {
      const lx = pa[i * 3]
      const ly = pa[i * 3 + 1]
      const lz = pa[i * 3 + 2]
      const d3 = (vOff + i) * 3
      posArr[d3] = (ly - cx) * olcek
      posArr[d3 + 1] = (lz - by) * olcek
      posArr[d3 + 2] = (lx - cz) * olcek
      if (na) {
        const nx = na[i * 3]
        const ny = na[i * 3 + 1]
        const nz = na[i * 3 + 2]
        const len = Math.hypot(ny, nz, nx) || 1
        normArr[d3] = ny / len
        normArr[d3 + 1] = nz / len
        normArr[d3 + 2] = nx / len
      } else {
        normArr[d3 + 1] = 1
      }
      const d2 = (vOff + i) * 2
      if (ua) {
        uvArr[d2] = ua[i * 2]
        uvArr[d2 + 1] = ua[i * 2 + 1]
      }
    }
    const idx = prim.getIndices()
    if (idx) {
      const ia = idx.getArray()
      for (let j = 0; j < ia.length; j++) idxArr[iOff++] = ia[j] + vOff
    } else {
      for (let j = 0; j < nv; j++) idxArr[iOff++] = j + vOff
    }
    vOff += nv
  }

  const buf = hedefDoc.getRoot().listBuffers()[0]
  return hedefDoc
    .createPrimitive()
    .setMaterial(materyal)
    .setAttribute('POSITION', hedefDoc.createAccessor().setType('VEC3').setArray(posArr).setBuffer(buf))
    .setAttribute('NORMAL', hedefDoc.createAccessor().setType('VEC3').setArray(normArr).setBuffer(buf))
    .setAttribute('TEXCOORD_0', hedefDoc.createAccessor().setType('VEC2').setArray(uvArr).setBuffer(buf))
    .setIndices(hedefDoc.createAccessor().setType('SCALAR').setArray(idxArr).setBuffer(buf))
}

if (!fs.existsSync(girdi)) hata('Kaynak GLB bulunamadi: ' + girdi)

const io = new NodeIO()
const kaynakDoc = await io.read(girdi)
const kaynakRoot = kaynakDoc.getRoot()

const gMin = [Infinity, Infinity, Infinity]
const gMax = [-Infinity, -Infinity, -Infinity]
const parcaPrimleri = new Map(Object.keys(GRUPLAR).map((id) => [id, new Map()]))
let eslenenSayisi = 0
const eksikAdlar = []

for (const n of kaynakRoot.listNodes()) {
  const mesh = n.getMesh()
  if (!mesh) continue
  const ebeveynAd = n.listParents().find((p) => p.propertyType === 'Node')?.getName() || n.getName()
  const parcaId = AD_TO_PARCA.get(ebeveynAd)
  if (!parcaId) {
    eksikAdlar.push(ebeveynAd)
    continue
  }
  eslenenSayisi++
  const matKume = parcaPrimleri.get(parcaId)
  for (const prim of mesh.listPrimitives()) {
    const matAd = prim.getMaterial()?.getName() || 'material'
    const pa = prim.getAttribute('POSITION').getArray()
    const nv = prim.getAttribute('POSITION').getCount()
    for (let i = 0; i < nv; i++) {
      const wx = pa[i * 3 + 1]
      const wy = pa[i * 3 + 2]
      const wz = pa[i * 3]
      if (wx < gMin[0]) gMin[0] = wx
      if (wy < gMin[1]) gMin[1] = wy
      if (wz < gMin[2]) gMin[2] = wz
      if (wx > gMax[0]) gMax[0] = wx
      if (wy > gMax[1]) gMax[1] = wy
      if (wz > gMax[2]) gMax[2] = wz
    }
    if (!matKume.has(matAd)) matKume.set(matAd, [])
    matKume.get(matAd).push({ prim, ad: ebeveynAd })
  }
}

if (eksikAdlar.length) hata('Eslenmeyen mesh dugumleri: ' + eksikAdlar.join(', '))

const donusum = {
  cx: (gMin[0] + gMax[0]) / 2,
  by: gMin[1],
  cz: (gMin[2] + gMax[2]) / 2,
  olcek: 500 / (gMax[0] - gMin[0]),
}

const hedefDoc = new Document()
hedefDoc.getRoot().getAsset().extras = {
  title: 'SILVER STRIKE ESTOC',
  author: 'Arthur Nicaise (https://sketchfab.com/iCreeplaCrepe)',
  license: 'CC-BY-NC-4.0 (http://creativecommons.org/licenses/by-nc/4.0/)',
  source: 'https://sketchfab.com/3d-models/silver-strike-estoc-8d158c8419f840e78a5d3fce0405a82e',
}
hedefDoc.createBuffer('estoc_buf')
const sahne = hedefDoc.createScene('ESTOC')
const kokDugum = hedefDoc.createNode('ESTOC_Root')
sahne.addChild(kokDugum)

const kaynakDokular = kaynakRoot.listTextures()
const dokuAl = (dosya, mime, yedekIdx) => {
  const yol = dokuKlasor ? path.join(dokuKlasor, dosya) : ''
  if (yol && fs.existsSync(yol)) {
    return hedefDoc.createTexture(dosya).setMimeType(mime).setImage(new Uint8Array(fs.readFileSync(yol)))
  }
  const yd = kaynakDokular[yedekIdx]
  return hedefDoc.createTexture(dosya).setMimeType(yd.getMimeType()).setImage(yd.getImage())
}

const m0Base = dokuAl('m0_base.jpg', 'image/jpeg', 0)
const m0Mr = dokuAl('m0_mr.jpg', 'image/jpeg', 1)
const m0Norm = dokuAl('m0_norm.jpg', 'image/jpeg', 2)
const m1Base = dokuAl('m1_base.jpg', 'image/jpeg', 3)
const m1Mr = dokuAl('m1_mr.jpg', 'image/jpeg', 4)
const m1Norm = dokuAl('m1_norm.jpg', 'image/jpeg', 5)
const m2Base = dokuAl('m2_base.jpg', 'image/jpeg', 6)
const m2Mr = dokuAl('m2_mr.jpg', 'image/jpeg', 7)
const m2Norm = dokuAl('m2_norm.jpg', 'image/jpeg', 8)
const m3Base = dokuAl('m3_mag_alpha.png', 'image/png', 9)

const opakMat = (ad, base, mr, norm) =>
  hedefDoc
    .createMaterial(ad)
    .setAlphaMode('OPAQUE')
    .setDoubleSided(true)
    .setBaseColorFactor([1, 1, 1, 1])
    .setMetallicFactor(1)
    .setRoughnessFactor(1)
    .setBaseColorTexture(base)
    .setMetallicRoughnessTexture(mr)
    .setOcclusionTexture(mr)
    .setOcclusionStrength(0.92)
    .setNormalTexture(norm)
    .setNormalScale(1.08)

const matMap = {
  material: opakMat('estoc_receiver', m0Base, m0Mr, m0Norm),
  material_1: opakMat('estoc_handguard', m1Base, m1Mr, m1Norm),
  material_2: opakMat('estoc_parts', m2Base, m2Mr, m2Norm),
  '003Transparent': hedefDoc
    .createMaterial('estoc_mag_glass')
    .setAlphaMode('BLEND')
    .setDoubleSided(true)
    .setBaseColorFactor([1, 1, 1, 0.72])
    .setMetallicFactor(0.25)
    .setRoughnessFactor(0.32)
    .setBaseColorTexture(m3Base)
    .setMetallicRoughnessTexture(m2Mr)
    .setNormalTexture(m2Norm)
    .setNormalScale(1.05),
}

const ozet = []
let toplamUcgen = 0
for (const id of Object.keys(GRUPLAR)) {
  const matKume = parcaPrimleri.get(id)
  if (matKume.size === 0) hata('Bos parca: ' + id)
  const mesh = hedefDoc.createMesh(id)
  let t = 0
  for (const [matAd, kayitlar] of matKume.entries()) {
    const hedefMat = matMap[matAd] || matMap.material
    const p = birlesikPrimitive(hedefDoc, kayitlar, hedefMat, donusum)
    mesh.addPrimitive(p)
    t += p.getIndices().getCount() / 3
  }
  toplamUcgen += t
  kokDugum.addChild(hedefDoc.createNode(id).setMesh(mesh))
  ozet.push(`${id}=${t}`)
}

await hedefDoc.transform(prune())
fs.mkdirSync(path.dirname(cikti), { recursive: true })
await io.write(cikti, hedefDoc)

const stat = fs.statSync(cikti)
console.log(`MESH=${eslenenSayisi} PARCA=${Object.keys(GRUPLAR).length} UCGEN=${toplamUcgen} BOYUT=${(stat.size / (1024 * 1024)).toFixed(2)} MB`)
console.log(ozet.join(' | '))
