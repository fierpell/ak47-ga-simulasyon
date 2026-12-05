import { calistir } from '../src/ga/motor.js'
import { takmaProblemi, sokmeProblemi } from '../src/ga/problem.js'
import { VARSAYILAN } from '../src/ga/varsayilanlar.js'

const ITERASYONLAR = [5, 20, 50, 80, 100, 150]
const TOHUMLAR = Array.from({ length: 10 }, (_, i) => i + 1)

function tablo(baslik, problem) {
  console.log(`\n${baslik}`)
  console.log('iterasyon | ort. doğru parça | ort. ihlal | ort. fitness (sn)')
  console.log('----------|------------------|------------|------------------')
  for (const iterasyon of ITERASYONLAR) {
    let dogru = 0
    let ihlal = 0
    let fitness = 0
    for (const tohum of TOHUMLAR) {
      const sonuc = calistir(problem, { ...VARSAYILAN, iterasyon, tohum })
      const son = sonuc.gecmis[sonuc.gecmis.length - 1]
      dogru += son.dogruParca
      ihlal += son.ihlal
      fitness += son.enIyi
    }
    const n = TOHUMLAR.length
    console.log(
      `${String(iterasyon).padStart(9)} | ${(dogru / n).toFixed(1).padStart(16)} | ${(ihlal / n)
        .toFixed(1)
        .padStart(10)} | ${(fitness / n).toFixed(1).padStart(17)}`,
    )
  }
}

tablo('TAKMA (diğer parametreler varsayılan, 10 tohum)', takmaProblemi())
tablo('SÖKME (diğer parametreler varsayılan, 10 tohum)', sokmeProblemi())
