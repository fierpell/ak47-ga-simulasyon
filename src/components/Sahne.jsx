import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import TufekModeli from './TufekModeli.jsx'
import { Arkaplan } from '../sahne/Ortam.jsx'

function Yukleniyor() {
  const { progress, active } = useProgress()
  if (!active) return null
  return (
    <div className="sahne-ust yukleniyor">
      <div className="yukleme-cubugu">
        <span style={{ width: `${progress}%` }} />
      </div>
      <p>Model yükleniyor… %{Math.round(progress)}</p>
    </div>
  )
}

function useAzHareket() {
  const [azHareket, setAzHareket] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const sorgu = window.matchMedia('(prefers-reduced-motion: reduce)')
    const degisti = () => setAzHareket(sorgu.matches)
    sorgu.addEventListener('change', degisti)
    return () => sorgu.removeEventListener('change', degisti)
  }, [])
  return azHareket
}

export default function Sahne({ tip, adimlar, ilerleme, ipucu, secili = null }) {
  const katman = useRef(null)
  const azHareket = useAzHareket()
  return (
    <div className="sahne">
      <Canvas
        flat
        dpr={[1, 2]}
        camera={{ fov: 38, position: [0, 0, 1000] }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
      >
        <Arkaplan />
        <Suspense fallback={null}>
          <TufekModeli
            tip={tip}
            adimlar={adimlar}
            ilerleme={ilerleme}
            secili={secili}
            azHareket={azHareket}
            katman={katman}
          />
        </Suspense>
        <EffectComposer multisampling={4} enableNormalPass={false}>
          <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={0.9} radius={0.72} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.28} darkness={0.75} />
        </EffectComposer>
      </Canvas>
      <div ref={katman} style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }} />
      <Yukleniyor />
      {ipucu && (
        <div className="sahne-ust ipucu">
          <p>Parametreleri seçip Çalıştır'a basın</p>
        </div>
      )}
    </div>
  )
}
