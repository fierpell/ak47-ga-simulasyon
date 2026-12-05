import { useId } from 'react'
import { sayiYaz } from '../bicim.js'

export default function Kaydirici({ alan, deger, onDegis, pasif = false }) {
  const kimlik = useId()
  const sayi = Number(deger)
  const gecerli = Number.isFinite(sayi) && deger !== '' ? Math.min(alan.max, Math.max(alan.min, sayi)) : alan.min
  const oran = (gecerli - alan.min) / (alan.max - alan.min)
  const ondalik = alan.adim < 1 ? 2 : 0

  return (
    <div className={pasif ? 'kaydirici pasif' : 'kaydirici'}>
      <label className="kaydirici-etiket" htmlFor={kimlik}>
        {alan.etiket}
      </label>
      <div className="kaydirici-satir">
        <div className="kaydirici-iz">
          <input
            type="range"
            className="aralik"
            aria-label={alan.etiket}
            min={alan.min}
            max={alan.max}
            step={alan.adim}
            value={gecerli}
            disabled={pasif}
            style={{ '--dolgu': `calc(${oran} * (100% - 16px) + 8px)` }}
            onChange={(e) => onDegis(e.target.value)}
          />
          <output className="balon" style={{ left: `calc(8px + (100% - 16px) * ${oran})` }}>
            {sayiYaz(gecerli, ondalik)}
          </output>
        </div>
        <input
          id={kimlik}
          type="number"
          className="sayi-kutusu"
          min={alan.min}
          max={alan.max}
          step={alan.adim}
          value={deger}
          disabled={pasif}
          onChange={(e) => onDegis(e.target.value)}
        />
      </div>
    </div>
  )
}
