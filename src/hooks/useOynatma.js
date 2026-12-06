import { useCallback, useEffect, useRef, useState } from 'react'
import { ADIM_SURESI } from '../sahne/poz.js'

export function useOynatma(n, onBitti) {
  const ilerleme = useRef(0)
  const hizRef = useRef(1)
  const bittiRef = useRef(onBitti)
  bittiRef.current = onBitti
  const [oynuyor, setOynuyor] = useState(false)
  const [hiz, setHizDurumu] = useState(1)
  const [adim, setAdim] = useState(0)

  const git = useCallback(
    (deger, ustSinir) => {
      const sinir = ustSinir ?? n
      ilerleme.current = Math.min(sinir, Math.max(0, deger))
      setAdim(Math.ceil(ilerleme.current))
    },
    [n],
  )

  const setHiz = useCallback((deger) => {
    hizRef.current = deger
    setHizDurumu(deger)
  }, [])

  const duraklat = useCallback(() => setOynuyor(false), [])

  const oynat = useCallback(() => {
    if (ilerleme.current >= n) git(0)
    setOynuyor(true)
  }, [n, git])

  const basa = useCallback(() => {
    setOynuyor(false)
    git(0)
  }, [git])

  const onceki = useCallback(() => {
    setOynuyor(false)
    git(Math.ceil(ilerleme.current) - 1)
  }, [git])

  const sonraki = useCallback(() => {
    setOynuyor(false)
    git(Math.floor(ilerleme.current) + 1)
  }, [git])

  useEffect(() => {
    if (!oynuyor) return undefined
    let onceki = performance.now()
    let kare
    const dongu = (simdi) => {
      const fark = (simdi - onceki) / 1000
      onceki = simdi
      git(ilerleme.current + (fark * hizRef.current) / ADIM_SURESI)
      if (ilerleme.current >= n) {
        setOynuyor(false)
        bittiRef.current?.()
      } else kare = requestAnimationFrame(dongu)
    }
    kare = requestAnimationFrame(dongu)
    return () => cancelAnimationFrame(kare)
  }, [oynuyor, n, git])

  return { ilerleme, oynuyor, hiz, adim, git, setHiz, oynat, duraklat, basa, onceki, sonraki }
}
