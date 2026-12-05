import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Grid, Lightformer, Sparkles } from '@react-three/drei'
import { AdditiveBlending, CanvasTexture, SRGBColorSpace } from 'three'
import { TEMALAR } from './temalar.js'

const arkaplanOnbellek = new Map()
const isikOnbellek = new Map()

function sahneDokusu(temaId) {
  if (arkaplanOnbellek.has(temaId)) return arkaplanOnbellek.get(temaId)
  const t = TEMALAR[temaId] ?? TEMALAR.valorant
  const w = 1024
  const h = 576
  const kanvas = document.createElement('canvas')
  kanvas.width = w
  kanvas.height = h
  const ctx = kanvas.getContext('2d')

  const ana = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.04, w * 0.5, h * 0.5, w * 0.72)
  ana.addColorStop(0, t.bgIc)
  ana.addColorStop(0.52, t.bgOrta)
  ana.addColorStop(1, t.bgDis)
  ctx.fillStyle = ana
  ctx.fillRect(0, 0, w, h)

  ctx.save()
  ctx.filter = 'blur(28px)'

  const bokehler = [
    [0.24, 0.36, 0.24, t.bokeh1, 0.26],
    [0.74, 0.34, 0.26, t.bokeh3, 0.28],
    [0.52, 0.46, 0.22, t.bokeh2, 0.22],
    [0.64, 0.62, 0.2, t.bokeh1, 0.18],
    [0.34, 0.68, 0.19, t.bokeh2, 0.14],
    [0.5, 0.18, 0.28, t.spotColor, 0.16],
  ]
  bokehler.forEach(([rx, ry, rr, renk, alfa]) => {
    const g = ctx.createRadialGradient(w * rx, h * ry, 0, w * rx, h * ry, w * rr)
    g.addColorStop(0, renk)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.globalAlpha = alfa
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  })

  ctx.globalAlpha = 0.36
  ctx.fillStyle = t.mimari
  const sutunlar = [
    [0.06, 0.22, 0.08, 0.8],
    [0.29, 0.32, 0.07, 0.7],
    [0.38, 0.26, 0.045, 0.76],
    [0.59, 0.18, 0.095, 0.85],
    [0.69, 0.29, 0.065, 0.74],
    [0.86, 0.24, 0.1, 0.78],
  ]
  sutunlar.forEach(([x, y, sw, sh]) => {
    ctx.fillRect(w * x, h * y, w * sw, h * sh)
  })

  ctx.beginPath()
  ctx.moveTo(0, h * 0.72)
  ctx.quadraticCurveTo(w * 0.28, h * 0.56, w * 0.52, h * 0.66)
  ctx.quadraticCurveTo(w * 0.78, h * 0.74, w, h * 0.58)
  ctx.lineTo(w, h)
  ctx.lineTo(0, h)
  ctx.closePath()
  ctx.globalAlpha = 0.44
  ctx.fill()

  const parlak = [
    [0.18, 0.28, 18, t.bokeh2, 0.35],
    [0.57, 0.22, 24, t.bokeh2, 0.28],
    [0.79, 0.42, 20, t.bokeh1, 0.32],
    [0.42, 0.31, 14, '#ffffff', 0.22],
    [0.65, 0.48, 16, t.bokeh2, 0.25],
    [0.28, 0.58, 22, t.bokeh3, 0.3],
  ]
  parlak.forEach(([rx, ry, r, renk, alfa]) => {
    ctx.globalAlpha = alfa
    ctx.fillStyle = renk
    ctx.beginPath()
    ctx.arc(w * rx, h * ry, r, 0, Math.PI * 2)
    ctx.fill()
  })

  ctx.restore()

  const altGolge = ctx.createLinearGradient(0, h * 0.55, 0, h)
  altGolge.addColorStop(0, 'rgba(0,0,0,0)')
  altGolge.addColorStop(1, 'rgba(6,8,14,0.62)')
  ctx.fillStyle = altGolge
  ctx.fillRect(0, h * 0.55, w, h * 0.45)

  const veri = ctx.getImageData(0, 0, w, h)
  let seed = 133791
  for (let i = 0; i < veri.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const gurultu = (((seed >>> 16) & 255) / 255 - 0.5) * 3.6
    veri.data[i] = Math.min(255, Math.max(0, veri.data[i] + gurultu))
    veri.data[i + 1] = Math.min(255, Math.max(0, veri.data[i + 1] + gurultu))
    veri.data[i + 2] = Math.min(255, Math.max(0, veri.data[i + 2] + gurultu))
  }
  ctx.putImageData(veri, 0, 0)

  const doku = new CanvasTexture(kanvas)
  doku.colorSpace = SRGBColorSpace
  arkaplanOnbellek.set(temaId, doku)
  return doku
}

function radyalIsikDokusu(renk) {
  if (isikOnbellek.has(renk)) return isikOnbellek.get(renk)
  const kanvas = document.createElement('canvas')
  kanvas.width = 256
  kanvas.height = 256
  const ctx = kanvas.getContext('2d')
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, renk)
  g.addColorStop(0.45, renk + '55')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  const doku = new CanvasTexture(kanvas)
  doku.colorSpace = SRGBColorSpace
  isikOnbellek.set(renk, doku)
  return doku
}

export function Arkaplan({ tema = 'valorant' }) {
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    scene.background = sahneDokusu(tema)
    return () => {
      scene.background = null
    }
  }, [scene, tema])
  return null
}

export default function Ortam({ model, tema = 'valorant', tepsiGorunur = false, azHareket = false }) {
  const t = TEMALAR[tema] ?? TEMALAR.valorant
  const { boy, tufekMerkez, zemin, vitrinZemin, sinir } = model
  const yukseklik = sinir.max.y - sinir.min.y
  const spotRef = useRef()
  const haloDoku = useMemo(() => radyalIsikDokusu(t.spotColor), [t.spotColor])
  const zeminDoku = useMemo(() => radyalIsikDokusu(t.zeminIsik), [t.zeminIsik])

  useFrame((state) => {
    if (spotRef.current && !azHareket) {
      spotRef.current.material.opacity = 0.2 + Math.sin(state.clock.elapsedTime * 0.7) * 0.022
    }
  })

  const aktifZeminY = tepsiGorunur ? zemin : vitrinZemin

  return (
    <>
      <Environment key={tema} resolution={512} frames={1} environmentIntensity={t.envIntensity}>
        <Lightformer
          form="rect"
          intensity={5.6}
          color="#fffaf2"
          position={[0, 7, 1.5]}
          rotation-x={Math.PI / 2 - 0.18}
          scale={[18, 4.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3.4}
          color={t.key}
          position={[4, 4.5, 7]}
          rotation-y={-0.38}
          rotation-x={0.32}
          scale={[11, 3.8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color={t.fill}
          position={[-8, 2.2, 5]}
          rotation-y={Math.PI / 2 - 0.3}
          scale={[11, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.9}
          color={t.rim2}
          position={[8, 1.8, 3]}
          rotation-y={-Math.PI / 2 + 0.25}
          scale={[10, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#e2e8f6"
          position={[0, -5, 5]}
          rotation-x={-Math.PI / 2 + 0.35}
          scale={[16, 6, 1]}
        />
        <Lightformer form="ring" intensity={4.8} color={t.rim1} position={[0, 1.6, -8]} scale={8} />
        <Lightformer
          form="rect"
          intensity={3.6}
          color={t.rim1}
          position={[0, 5.5, -7]}
          rotation-x={0.55}
          scale={[16, 2.2, 1]}
        />
        <Lightformer form="rect" intensity={1.9} color="#ffffff" position={[0, 1.2, 10]} scale={[14, 2.2, 1]} />
      </Environment>

      <hemisphereLight args={[t.hemiSky, t.hemiGround, 0.95]} />
      <directionalLight position={[boy * 0.65, boy * 1.15, boy * 1.05]} intensity={2.9} color={t.key} />
      <directionalLight position={[-boy * 0.85, boy * 0.25, boy * 0.85]} intensity={1.35} color={t.fill} />
      <directionalLight position={[0, -boy * 0.55, boy * 0.75]} intensity={0.65} color={t.fill} />
      <directionalLight position={[-boy * 0.35, boy * 0.9, -boy * 1.05]} intensity={3.1} color={t.rim1} />
      <directionalLight position={[boy * 0.55, boy * 0.4, -boy * 1.0]} intensity={2.1} color={t.rim2} />

      <mesh ref={spotRef} position={[tufekMerkez.x, tufekMerkez.y + boy * 0.04, tufekMerkez.z - boy * 0.58]}>
        <planeGeometry args={[boy * 2.4, boy * 1.35]} />
        <meshBasicMaterial
          map={haloDoku}
          transparent
          opacity={0.19}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <mesh
        position={[tufekMerkez.x, aktifZeminY + boy * 0.001, tufekMerkez.z]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[boy * 2.5, boy * 1.3]} />
        <meshBasicMaterial
          map={zeminDoku}
          transparent
          opacity={tepsiGorunur ? 0.28 : 0.34}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <Grid
        position={[tufekMerkez.x, aktifZeminY - boy * 0.002, tufekMerkez.z]}
        args={[12, 12]}
        cellSize={boy * 0.06}
        cellThickness={0.5}
        cellColor={t.gridCell}
        sectionSize={boy * 0.3}
        sectionThickness={0.9}
        sectionColor={t.gridSection}
        fadeDistance={boy * 2.2}
        fadeStrength={2.1}
        infiniteGrid
      />

      <ContactShadows
        position={[tufekMerkez.x, aktifZeminY, tufekMerkez.z]}
        scale={boy * 1.85}
        far={tepsiGorunur ? yukseklik * 1.45 : boy * 0.55}
        blur={tepsiGorunur ? 2.6 : 3.1}
        opacity={tepsiGorunur ? 0.55 : 0.42}
        resolution={256}
        color="#05070c"
      />

      {!azHareket && (
        <Sparkles
          count={42}
          size={2.4}
          speed={0.22}
          opacity={0.32}
          color={t.sparkleColor}
          position={[tufekMerkez.x, tufekMerkez.y, tufekMerkez.z - boy * 0.1]}
          scale={[boy * 1.9, boy * 0.95, boy * 0.85]}
        />
      )}
    </>
  )
}
