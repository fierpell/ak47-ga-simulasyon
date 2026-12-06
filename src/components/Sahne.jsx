import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import TufekModeli from './TufekModeli.jsx'
import { Arkaplan } from '../sahne/Ortam.jsx'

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

export default function Sahne({
  silah,
  tip,
  adimlar,
  ilerleme,
  secili = null,
  odakParca = null,
  onParcaSec,
  tema = 'valorant',
  kaplama = 'orijinal',
  patlatma = 0,
  kameraAci = 'oto',
  kameraTetik = 0,
  otoDonus = true,
  etiketModu = 'akilli',
  sonucVar = false,
  panelPay,
  parcaOdakTetik = 0,
}) {
  const katman = useRef(null)
  const azHareket = useAzHareket()

  return (
    <div className="sahne">
      <Canvas
        flat
        dpr={[1, 2]}
        camera={{ fov: 35, position: [0, 0, 1000] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => onParcaSec?.(null)}
      >
        <Arkaplan tema={tema} />
        <Suspense fallback={null}>
          <TufekModeli
            key={silah.id}
            silah={silah}
            tip={tip}
            adimlar={adimlar}
            ilerleme={ilerleme}
            secili={secili}
            odakParca={odakParca}
            onParcaSec={onParcaSec}
            azHareket={azHareket}
            katman={katman}
            tema={tema}
            kaplama={kaplama}
            patlatma={patlatma}
            kameraAci={kameraAci}
            kameraTetik={kameraTetik}
            otoDonus={otoDonus}
            etiketModu={etiketModu}
            sonucVar={sonucVar}
            panelPay={panelPay}
            parcaOdakTetik={parcaOdakTetik}
          />
        </Suspense>
        <EffectComposer multisampling={4} enableNormalPass={false}>
          <Bloom mipmapBlur luminanceThreshold={1.32} luminanceSmoothing={0.26} intensity={0.42} radius={0.5} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.38} darkness={0.36} />
        </EffectComposer>
      </Canvas>
      <div ref={katman} className="sahne-katman" />
    </div>
  )
}
