import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Grid, Lightformer } from '@react-three/drei'
import { CanvasTexture, SRGBColorSpace } from 'three'

function gradyanDokusu() {
  const kanvas = document.createElement('canvas')
  kanvas.width = 512
  kanvas.height = 512
  const cizim = kanvas.getContext('2d')
  const gradyan = cizim.createRadialGradient(256, 236, 0, 256, 256, 380)
  gradyan.addColorStop(0, '#16241f')
  gradyan.addColorStop(0.55, '#0e1714')
  gradyan.addColorStop(1, '#070b0a')
  cizim.fillStyle = gradyan
  cizim.fillRect(0, 0, 512, 512)
  const veri = cizim.getImageData(0, 0, 512, 512)
  for (let i = 0; i < veri.data.length; i += 4) {
    const gurultu = (Math.random() - 0.5) * 3
    veri.data[i] += gurultu
    veri.data[i + 1] += gurultu
    veri.data[i + 2] += gurultu
  }
  cizim.putImageData(veri, 0, 0)
  const doku = new CanvasTexture(kanvas)
  doku.colorSpace = SRGBColorSpace
  return doku
}

export function Arkaplan() {
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const doku = gradyanDokusu()
    scene.background = doku
    return () => {
      scene.background = null
      doku.dispose()
    }
  }, [scene])
  return null
}

export default function Ortam({ model }) {
  const { boy, tufekMerkez, zemin, sinir } = model
  const yukseklik = sinir.max.y - sinir.min.y
  return (
    <>
      <Environment resolution={256} frames={1} environmentIntensity={0.85}>
        <Lightformer form="rect" intensity={3.4} color="#ffffff" position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[14, 7, 1]} />
        <Lightformer form="rect" intensity={1.8} color="#d8fbe9" position={[-7, 2, 3]} rotation-y={Math.PI / 2} scale={[9, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#fff0d2" position={[7, 1, 4]} rotation-y={-Math.PI / 2} scale={[9, 2.5, 1]} />
        <Lightformer form="ring" intensity={3} color="#10b981" position={[0, 2, -8]} scale={6} />
        <Lightformer form="rect" intensity={0.9} color="#6ee7b7" position={[0, -3, 6]} rotation-x={-Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[0, 1.5, 9]} scale={[10, 2, 1]} />
      </Environment>

      <ambientLight intensity={0.12} color="#cfe9dd" />
      <directionalLight position={[boy * 0.7, boy * 1.1, boy * 0.9]} intensity={2.3} color="#fff6e6" />
      <directionalLight position={[-boy * 0.9, boy * 0.3, boy * 0.6]} intensity={0.7} color="#bfe9d6" />
      <directionalLight position={[-boy * 0.2, boy * 0.8, -boy * 1.1]} intensity={2.6} color="#34d399" />

      <Grid
        position={[tufekMerkez.x, zemin - boy * 0.002, tufekMerkez.z]}
        args={[10, 10]}
        cellSize={boy * 0.05}
        cellThickness={0.6}
        cellColor="#1b3a30"
        sectionSize={boy * 0.25}
        sectionThickness={1}
        sectionColor="#2b6a54"
        fadeDistance={boy * 2.6}
        fadeStrength={1.6}
        infiniteGrid
      />

      <ContactShadows
        position={[tufekMerkez.x, zemin, tufekMerkez.z]}
        scale={boy * 1.9}
        far={yukseklik * 1.4}
        blur={2.6}
        opacity={0.7}
        resolution={512}
        color="#000000"
      />
    </>
  )
}
