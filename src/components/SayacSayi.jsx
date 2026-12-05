import { useEffect, useRef } from 'react'
import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import { sayiYaz } from '../bicim.js'

export default function SayacSayi({ deger, sure = 0.9, className }) {
  const kutu = useRef(null)
  const deger0 = useMotionValue(0)
  const azHareket = useReducedMotion()

  useEffect(() => {
    const yaz = (v) => {
      if (kutu.current) kutu.current.textContent = sayiYaz(v, 0)
    }
    const iptal = deger0.on('change', yaz)
    const kontrol = animate(deger0, deger, {
      duration: azHareket ? 0 : sure,
      ease: 'easeOut',
      onComplete: () => {
        if (kutu.current) kutu.current.textContent = sayiYaz(deger, 1)
      },
    })
    return () => {
      iptal()
      kontrol.stop()
    }
  }, [deger, sure, azHareket, deger0])

  return (
    <span ref={kutu} className={className}>
      {sayiYaz(0, 0)}
    </span>
  )
}
