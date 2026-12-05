import { useCallback, useEffect, useRef, useState } from 'react'

export function useOnizleme() {
  const [onizleme, setOnizleme] = useState(null)
  const kare = useRef(0)

  const durdur = useCallback(() => {
    if (!kare.current) return
    cancelAnimationFrame(kare.current)
    kare.current = 0
    setOnizleme(null)
  }, [])

  const baslat = useCallback(({ son, sure, onAdim, onBitti }) => {
    cancelAnimationFrame(kare.current)
    const baslangic = performance.now()
    let sonN = -1
    const dongu = (simdi) => {
      const oran = Math.min(1, (simdi - baslangic) / sure)
      const n = Math.round(oran * son)
      if (n !== sonN) {
        sonN = n
        onAdim(n)
        setOnizleme({ nesil: n, son })
      }
      if (oran >= 1) {
        kare.current = 0
        setOnizleme(null)
        onBitti()
        return
      }
      kare.current = requestAnimationFrame(dongu)
    }
    setOnizleme({ nesil: 0, son })
    kare.current = requestAnimationFrame(dongu)
  }, [])

  useEffect(() => () => cancelAnimationFrame(kare.current), [])

  return { onizleme, baslat, durdur }
}
