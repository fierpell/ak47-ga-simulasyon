# Araştırma Raporu — Genetik Algoritma ile Silah Takma/Sökme Simülasyonu
Tarih: 2026-12-01 · Teslim: haftaya (muhtemelen 7 Aralık 2026) · İlk gösterenlere artı puan

## 0. Hocanın İstekleri
Ses kaydı gürültülü; maddeler [hoca-transkript.txt](hoca-transkript.txt) dosyasından çıkarılan yorumdur, köşeli parantez = dakika:saniye.

**Konu:** Genetik algoritma (GA) ile bir silahın en kısa sürede ve doğru şekilde takılması ve sökülmesi. [03:43]

1. Gerçek bir silah seç; parçası/aparatı çok olan, tercihen ağır silah. Herkesin silahı farklı olacak. [00:16–00:31]
2. **En az 15 parça.** 3 parçalı silah kabul edilmez. [02:09, 10:48–10:57]
3. Parçalar listelenir; her parça bir **gen**, her parçanın bir indeksi var. [00:33, 04:37, 06:53]
4. **İki sekme:** Takma ve Sökme. Takmada dağınık parçalar birleşir, sökmede tam silah ayrılır. [02:26–02:36]
5. **GA parametreleri arayüzden girilir**, "Çalıştır" ile simülasyon başlar. [00:36, 02:18–02:24]
6. Sonuç **adım adım animasyonla** gösterilir: sıra numarası ve oklar. [00:40–00:46, 02:38–02:40]
7. **Aşama/modül yapısı:** 1., 2., 3. aşama. Bir aşamada bir veya birden çok parça olabilir; birden çok parça varken sırayı GA fitness'a göre seçer. [00:46–01:02]
8. **Amaç en kısa süre.** Her çalıştırmanın süresi görünür ve kıyaslanır ("bu söküm 10 sn, öbürü 7 sn, bu parametre daha iyi"). [02:44–02:50]
9. **Kötü parametrede hatalar görünsün:** az iterasyonda parçalar yanlış yuvaya gider (ör. şarjörün yerine gez-arpacık), silah karışık görünür. Bu normal ve algoritmanın çalıştığını gösterir. ~100 iterasyonda tam oturmalı, 80-90'da birkaç hata, 5'te tamamen dağınık. [04:54–05:08, 06:26–06:40, 08:37–09:16]
10. **Fitness fonksiyonu senin tasarımın**, ama konumları elle sabitlemek yok ("orayı sabitledim" kabul edilmez). [05:55–06:10]
11. **Log:** her iterasyonda hangi parçanın hangi yuvada olduğu kaydedilir; sadece son sonuca bakılmaz. [06:44–07:14]
12. Algoritma hızlı olmalı (saniyeler içinde). [07:32–07:46]
13. Kodu ve parametreleri öğrenci kendisi yazar, nasıl çalıştığını anlatabilmeli. Sunum projeksiyonda. [03:18, 03:54, 11:51]
14. Tavsiye: YouTube'daki genetik algoritma videolarını izleyin. [07:59–08:11]

## 1. Önerilen GA Tasarımı
**Parça verisi** (her parça için): ad, doğru yuva (3D konum), aşama (1-4), ön koşul parçalar, alet (el / tornavida / zımba), yön (üst / alt / ön / arka / yan), işlem süresi (sn).

**Takma kromozomu (iki katman):**
- *Yerleşim:* hangi parça hangi yuvaya (permütasyon). Yanlışsa silah 3D'de karışık görünür.
- *Sıra:* yuvaların doldurulma sırası (permütasyon). Süre ve ön koşul ihlalleri buradan gelir.

**Sökme kromozomu:** tam silahtan parçaların çıkarılma sırası (permütasyon). Bir parça, onu kapatan parçalar sökülmeden çıkamaz.

**Fitness (düşük = iyi):** toplam süre = parça süreleri + alet değişimi cezası + yön değişimi cezası + ön koşul ihlali cezası + yanlış yuva cezası.

**Operatörler:** turnuva seçimi, elitizm, OX (sıralı çaprazlama), swap / inversion mutasyonu.

**Arayüz parametreleri:** popülasyon büyüklüğü, iterasyon (nesil) sayısı, çaprazlama oranı, mutasyon oranı, elit sayısı, turnuva boyutu, rastgele tohum.

## 2. Model Adayları
**Şart: en az 15 ayrı parça (mesh).** Ücretsiz ve bu kadar parçalı hazır GLB model nadir; parça sayısı model indirilince kesinleşir.

| # | Model | Lisans | Parça bilgisi | Not |
|---|---|---|---|---|
| 1 | [AK-47 Kalashnikov](https://sketchfab.com/3d-models/f73faf9b45114f6983433fba1ebf3c93) | CC-BY | "Parçalar doğru isimli", hareketli parçalar ayrı | ~11k üçgen |
| 2 | [Kar98k](https://sketchfab.com/3d-models/d2e0c38707c742d88ed4bd85df4ec8bf) | CC-BY | "Tüm parçalar isimli" | ~19,5k üçgen, ağır silah değil |
| 3 | [AK-47 Game-Ready Low Poly](https://sketchfab.com/3d-models/924c359e9d7648049664cb93d896e40a) | CC-BY | "Mantıksal bileşenlere ayrılmış" | ~9k üçgen |
| 4 | [Firearms Kit 1.0](https://sketchfab.com/3d-models/c89000ea5b1440ca8baa772b84702fac) | CC0 | Çok silah, parçalar ayrı | 1,3M üçgen, Blender gerekir |
| 5 | [Mosin-Nagant (Fab)](https://fab.com/listings/81f07b4f-bd4b-415b-9083-c38378029c49) | Ücretli | 16 isimli obje | Önerilmez |

- 15'in altında kalırsa: ağır silah (makineli tüfek) modeli aranır ya da aksesuarlar (dürbün, çatal ayak, susturucu, askı) parça olarak eklenir.
- CC-BY atıf ister: uygulamada "Model: <ad>, <yazar>, CC-BY 4.0, Sketchfab" yazılmalı.

## 3. Benzer Çalışmalar
- **Akademik:** GA ile montaj sırası planlama (*assembly sequence planning*) ve demontaj sırası planlama (*disassembly sequence planning*). Klasik yaklaşım: permütasyon kromozomu, ön koşul (precedence) matrisi, alet ve yön değişimi cezası. Bu ödevin tasarımı bu yaklaşıma dayanıyor.
- **Arayüz ilhamı:**
  - [World of Guns: Gun Disassembly](https://store.steampowered.com/app/262410): sökme/takma modları, X-ray.
  - [PC Anatomy](https://github.com/Yoosseph/pc-anatomy): web, three.js; parça kartı ve sökme kaydırıcısı.
  - [model-viewer etiketleri](https://modelviewer.dev/examples/annotations/): 3D noktaya bağlı numara/etiket.

## 4. Özellikler
### Must-Have
1. Takma / Sökme sekmeleri, GA parametre paneli ve Çalıştır butonu
2. 3D silah üzerinde adım adım animasyon (sıra numarası + ok); yanlış yuvalar kırmızı
3. Sonuç kartı: toplam süre, en iyi fitness, doğru yerleşen parça sayısı, çalışma süresi
4. İterasyon logu (her iterasyonda parça → yuva), CSV olarak indirme
5. Fitness-iterasyon grafiği ve çalıştırmaları kıyaslama tablosu

### Nice-to-Have
1. İterasyon kaydırıcısı: herhangi bir iterasyonun en iyi çözümünü 3D'de göster
2. Hazır parametre setleri ("iyi" / "kötü" demo)
3. Animasyon hızı ayarı, parça bilgi kartı
4. Sabit tohumla tekrarlanabilir sonuç

## 5. Teknik Öneriler
- Vite + React + three.js (@react-three/fiber 9, @react-three/drei 10).
- GA saf JavaScript ile, kütüphanesiz (hoca kodu öğrencinin yazmasını istiyor). Web Worker'da çalışır, arayüz donmaz.
- Parça verisi `parts.json` dosyasında: yuva, aşama, ön koşul, alet, yön, süre.
- Grafik için hafif bir kütüphane (Chart.js ya da Recharts).
- Sunucu ve veritabanı gerekmez, tamamen tarayıcıda çalışır.

## 6. Plan
1. Model seçimi ve parça sayımı (en az 15)
2. Parça verisi + GA çekirdeği + birim testleri
3. 3D sahne + Takma/Sökme animasyonu
4. Parametre paneli, log, grafik, kıyaslama tablosu
5. Cilalama ve sunum provası
