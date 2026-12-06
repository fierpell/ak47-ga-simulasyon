# Tasarım — Genetik Algoritma ile AK-47 Takma / Sökme Simülasyonu

## 1. Problem
Dağınık duran 21 parçalı bir AK-47'yi **en kısa sürede ve doğru** birleştirecek (takma) ve birleşik tüfeği **en kısa sürede ve doğru** parçalarına ayıracak (sökme) işlem sırasını genetik algoritma (GA) ile bulmak. Sonuç 3D modelde adım adım canlandırılır; parametreler değiştirilerek süreler kıyaslanır.

## 2. Parçalar (21)
Her parçanın bir **yuvası** (tüfekteki doğru yeri) vardır; yuva numarası = parça numarası.

| # | id | Parça | Aşama | Ön koşul (önce takılı olmalı) | Alet | Yön | Takma süresi (sn) |
|---|---|---|---|---|---|---|---|
| 1 | receiver | Gövde | 1 Ana gövde | — | el | üst | 5 |
| 2 | barrel | Namlu | 1 Ana gövde | receiver | pres | ön | 12 |
| 3 | rear_sight_block | Gez yuvası | 2 Namlu grubu | barrel | zımba | üst | 6 |
| 4 | rear_sight_leaf | Gez | 2 Namlu grubu | rear_sight_block | zımba | üst | 4 |
| 5 | gas_block | Gaz bloğu | 2 Namlu grubu | barrel | zımba | üst | 6 |
| 6 | front_sight | Arpacık | 2 Namlu grubu | barrel | zımba | ön | 6 |
| 7 | muzzle_brake | Namlu freni | 2 Namlu grubu | front_sight | el | ön | 3 |
| 8 | trigger | Tetik grubu | 3 Tetik ve kundak | receiver | zımba | yan | 7 |
| 9 | safety | Emniyet kolu | 3 Tetik ve kundak | trigger | zımba | yan | 4 |
| 10 | trigger_guard | Tetik korkuluğu | 3 Tetik ve kundak | receiver | tornavida | alt | 5 |
| 11 | mag_catch | Şarjör mandalı | 3 Tetik ve kundak | trigger_guard | zımba | alt | 4 |
| 12 | pistol_grip | Kabza | 3 Tetik ve kundak | trigger_guard | tornavida | alt | 5 |
| 13 | stock | Dipçik | 3 Tetik ve kundak | receiver | tornavida | arka | 6 |
| 14 | lower_handguard | Alt el kundağı | 3 Tetik ve kundak | barrel, rear_sight_block | el | alt | 4 |
| 15 | cleaning_rod | Temizleme çubuğu | 4 Saha sökme | front_sight, lower_handguard | el | ön | 2 |
| 16 | gas_tube | Gaz borusu | 4 Saha sökme | gas_block, rear_sight_block | el | üst | 4 |
| 17 | upper_handguard | Üst el kundağı | 4 Saha sökme | gas_tube, lower_handguard | el | üst | 3 |
| 18 | handguard_latch | El kundağı mandalı | 4 Saha sökme | upper_handguard | el | yan | 2 |
| 19 | bolt | Sürgü | 4 Saha sökme | receiver, trigger, gas_tube | el | üst | 5 |
| 20 | dust_cover | Toz kapağı | 4 Saha sökme | bolt | el | üst | 3 |
| 21 | magazine | Şarjör | 4 Saha sökme | mag_catch, dust_cover | el | alt | 2 |

Sökme süresi = takma süresinin 0,7 katı (0,5 sn'ye yuvarlanır). Sökmede ön koşul tersine döner: bir parça, ona bağlı parçaların hepsi sökülmeden çıkarılamaz.

## 3. Sabitler (ceza ve maliyetler)
| Sabit | Değer | Anlamı |
|---|---|---|
| ALET_DEGISIMI | 4 sn | Önceki adımdan farklı alet |
| YON_DEGISIMI | 2 sn | Tüfeği çevirmek (önceki adımdan farklı yön) |
| SIRA_IHLALI | 25 sn | Ön koşulu tamamlanmamış adım (takmada eksik ön koşul, sökmede hâlâ takılı bağımlı parça) |
| YANLIS_YUVA | 30 sn | Yanlış parça yanlış yuvaya takıldı (söküp yeniden takma) |

İlk adımda alet/yön değişimi sayılmaz.

## 4. Genetik Algoritma
### Kromozom
- **Takma:** iki permütasyon.
  - `yerlesim[y] = p`: y numaralı yuvaya p numaralı parça takılır. Her parça bir gen.
  - `sira[k] = y`: k. adımda y numaralı yuva doldurulur.
- **Sökme:** tek permütasyon `sira[k] = y`: k. adımda y numaralı yuvadaki parça sökülür (başlangıçta tüfek doğru birleşik).

### Fitness (küçük = iyi) = simüle edilen toplam süre (sn)
Takma, k = 0..20 için `y = sira[k]`, `p = yerlesim[y]`:
1. süre += yuvanın takma süresi
2. önceki adımın aletinden farklıysa + ALET_DEGISIMI; yönünden farklıysa + YON_DEGISIMI (alet/yön yuvanınkidir)
3. y'nin ön koşul yuvalarından biri henüz doldurulmadıysa + SIRA_IHLALI (ihlal sayısı +1)
4. p ≠ y ise + YANLIS_YUVA (yanlış sayısı +1)

Sökme: aynı mantık, sökme süresi ile; 3. madde: y'ye bağlı (y'yi ön koşul alan) bir yuva hâlâ doluysa + SIRA_IHLALI. Yanlış yuva cezası yoktur.

Değerlendirme çıktısı: `fitness`, `dogruParca`, `ihlal`, `aletDegisimi`, `yonDegisimi`, `adimlar[]` (her adım: sıra, yuva, parça, başlangıç sn, süre, alet/yön değişti mi, ihlal mi, yanlış mı).

### Operatörler
- **Başlangıç:** rastgele permütasyonlar (tohumlu RNG: mulberry32, aynı tohum = aynı sonuç).
- **Seçim:** turnuva (k birey içinden en iyisi) veya rulet (ağırlık = 1 / fitness).
- **Çaprazlama** (olasılık `pc`, takmada iki permütasyona ayrı ayrı): `yerlesim` her zaman PMX; `sira` için PMX veya OX (seçilen tip yalnızca `sira`ya uygulanır).
- **Mutasyon** (her permütasyon için olasılık `pm`): `yerlesim` her zaman takas; `sira` için takas, ters çevirme veya araya ekleme (bir geni çıkarıp başka konuma koy).
- **Gerekçe:** yerleşim bir atama problemidir, bu yüzden konumu koruyan PMX ve takas kullanılır. Sıra bir dizilim problemidir; ön koşullu sıralamada takas ve ters çevirme yeni ihlal üretir, bu yüzden varsayılan mutasyon araya eklemedir. Sıra için çaprazlama tipi deneyle seçildi: 10 tohumluk testte PMX + araya ekleme hem takmada (10/10) hem sökmede (9/10) ihlalsiz sonuca ulaştı, OX + araya ekleme sökmede 8/10'da kaldı.
- **Elitizm:** en iyi `e` birey değişmeden sonraki nesle geçer.
- **Bitiş:** iterasyon sayısı kadar nesil.

### Parametreler (arayüzden)
| Parametre | Varsayılan | Aralık |
|---|---|---|
| Popülasyon | 60 | 10–500 |
| İterasyon (nesil) | 100 | 1–1000 |
| Çaprazlama oranı | 0,9 | 0–1 |
| Mutasyon oranı | 0,4 | 0–1 |
| Elit sayısı | 1 | 0–10 |
| Seçim | Turnuva | Turnuva / Rulet |
| Turnuva boyutu | 3 | 2–10 |
| Çaprazlama tipi (sıra) | PMX | PMX / OX |
| Mutasyon tipi (sıra) | Araya ekleme | Takas / Ters çevirme / Araya ekleme |
| Tohum | 42 | tam sayı |

Hazır ayarlar: **İyi ayar** (pop 80, iter 150, pc 0,9, pm 0,4, elit 1) ve **Kötü ayar** (pop 10, iter 5, pc 0,5, pm 0,9, elit 0, sıra için PMX + ters çevirme).

### Beklenen davranış (hocanın istediği)
Varsayılan ayarlarla takmada ~100 iterasyonda 21/21 doğru yerleşim ve 0 ihlal; 5 iterasyonda parçaların çoğu yanlış yuvada; 50 iterasyonda birkaç hata. Sabitler ve varsayılanlar bu davranışa göre ayarlanır.

### Log
Her iterasyon için: iterasyon no, en iyi fitness, ortalama fitness, en kötü fitness, en iyi bireyin doğru parça sayısı ve ihlal sayısı, en iyi bireyin yerleşimi (parça → yuva) ve sırası. CSV olarak indirilebilir.

## 5. Arayüz
- **Üst:** başlık + iki sekme: **Takma** / **Sökme**. Her sekmenin kendi sonucu ve kıyaslama tablosu vardır.
- **Sol panel:** parametre formu, Çalıştır, İyi ayar, Kötü ayar.
- **Orta:** 3D sahne (döndür / yakınlaştır). Oynatma kontrolleri: Başa, Önceki adım, Oynat/Duraklat, Sonraki adım, hız (0,5× / 1× / 2× / 4×). **İterasyon kaydırıcısı:** seçilen iterasyonun en iyi çözümü gösterilir (5. iterasyonda karışık tüfek, son iterasyonda doğru tüfek).
- **Sağ panel:** sonuç kartı (toplam süre, doğru parça x/21, ihlal, alet ve yön değişimi, algoritma süresi ms, en iyiye ulaşılan iterasyon) + adım listesi (ör. "5. Gez → Şarjör yuvası ✗ +30 sn"); oynatılan adım vurgulanır.
- **Alt:** fitness grafiği (iterasyona göre en iyi ve ortalama, seçili iterasyonda dikey çizgi), log tablosu + CSV indir, kıyaslama tablosu (her çalıştırma: parametreler, süre, doğru, ihlal, ms; en iyi satır vurgulu; Temizle).
- **Alt bilgi:** model atfı (CC-BY 4.0).

### 3D animasyon
- Parçalar sahne yüklenince ortak bir gruba alınır (dünya konumu korunarak). Parçanın birleşik hâldeki merkezi = yuvasının merkezi.
- **Masa:** dağınık parçalar tüfeğin altında ızgara düzeninde durur (aşamaya göre sıralı).
- **Takma:** başta tüm parçalar masada; k. adımda parça masadan yuvaya yay çizerek gider; üstünde adım numarası belirir, hareket boyunca bir ok gösterilir. Yanlış yuvaya giden parça o yuvanın merkezine konur ve **kırmızı** olur; sıra ihlali **turuncu**; aktif parça **zümrüt yeşili**.
- **Sökme:** başta tüfek birleşik; k. adımda parça önce kendi yönünde (ön = +X, arka = −X, üst = +Y, alt = −Y, yan = +Z) dışarı çıkar, sonra masaya gider; ihlal varsa turuncu yanar ve "+25 sn" etiketi çıkar.
- Sahne internetsiz çalışmalı (CDN'den ortam haritası yok; fontlar yerel paket).

### Görsel stil
Koyu tema, zümrüt gradient (#065f46 → #059669 → #10b981), başlıklar Bricolage Grotesque, metin DM Sans. Bootstrap yok; tek `global.css`. Arayüz dili Türkçe.

## 6. Teknik
- Vite + React + three.js (@react-three/fiber, @react-three/drei), testler Vitest.
- GA saf JavaScript, kütüphanesiz: `src/ga/` (rng, operatörler, problem tanımı, motor). Parça verisi `src/data/parcalar.js`.
- Model: `public/models/ak47.glb` (21 parça düğümü, adları yukarıdaki `id`). Kaynak dosyalar `kaynak/` klasöründe.
- Kodda yorum satırı yok; açıklama bu belgede.

## Ek: Modelin 21 parçaya bölünmesi
Kaynak: `kaynak/ak-47_kalashnikov_assault_rifle.glb` (Sketchfab, CC-BY). Koordinatlar dünya uzayında; X uzun eksen (+X namlu ucu), Y yukarı.

**Hazır ayrı mesh'ler → parça:** Bolt → bolt · Magazine → magazine · Magazine Catch → mag_catch · Rear Sight Leaf (alt düğümü Elevating Slide Catch ile) → rear_sight_leaf · Safety Lever → safety · Trigger → trigger · Handguard Latch → handguard_latch. **Silinir:** Cartridge, Shell Casing.

**"AK47 Body" mesh'i** birbirine bağlı olmayan 47 adadan oluşur (kaynak noktaları aynı konumda olan köşeler birleştirilerek bulunur). Ada merkezine göre eşleme:

| Ada merkezi (x, y, z) | Üçgen | Parça |
|---|---|---|
| 144.1, 123.1, 0.0 | 1566 | gas_tube |
| 81.5, 102.4, 0.2 | 714 | lower_handguard |
| -40.6, 119.8, 0.0 | 565 | dust_cover |
| -35.4, 105.0, 0.0 | 559 | receiver |
| -172.3, 76.0, 0.2 | 548 | stock |
| 94.8, 124.1, 0.1 | 408 | upper_handguard |
| 230.1, 118.3, 0.0 | 402 | front_sight |
| 42.5, 131.6, 0.0 | 304 | rear_sight_block |
| 249.2, 108.9, 0.0 | 256 | muzzle_brake |
| -89.3, 58.1, 0.0 | 214 | pistol_grip |
| 175.7, 115.8, 0.0 | 180 | gas_block |
| 38.5, 103.4, 0.2 | 168 | lower_handguard |
| 124.5, 106.3, 0.1 | 151 | lower_handguard |
| 124.5, 123.6, 0.1 | 151 | upper_handguard |
| 65.1, 124.1, 0.1 | 151 | upper_handguard |
| 182.8, 108.9, 0.0 | 110 | barrel |
| 43.7, 124.4, 0.0 | 104 | rear_sight_block |
| -52.7, 80.6, 0.0 | 78 | trigger_guard |
| -33.0, 83.3, 0.0 | 70 | trigger_guard |
| -102.4, 118.5, 0.0 | 62 | dust_cover |
| 233.3, 127.8, ±2.2 | 46 | front_sight |
| 62.1, 123.0, 0.0 | 46 | gas_tube |
| 179.2, 100.6, 0.0 | 34 | cleaning_rod |
| -116.4, 109.0, 0.2 | 26 | stock |
| -112.3, 85.4, 0.2 | 26 | stock |
| -84.4, 86.2, -0.1 | 16 | pistol_grip |

Tabloda olmayan küçük adalar (perçin, vida) en yakın eşlenmiş adanın parçasına verilir (mesafe: ada merkezinin eşlenmiş adanın sınır kutusuna uzaklığı; eşitlikte küçük kutu).

## 7. V2 Vitrin ve İnceleme Yükseltmesi (`feat/inspect-ui`)
- **Stüdyo Sahnesi (`src/sahne/Ortam.jsx`, `src/sahne/temalar.js`):** İnternetsiz prosedürel bokeh/mimari arka plan dokusu (dithering ile bantsız), 8 panelli HDR benzeri `Lightformer` softbox + rim light ortam haritası, yumuşak spot hale ve `Sparkles` toz partikülleri. Üç değiştirilebilir atmosfer teması: *Valorant Gece*, *CS2 Cephanelik* ve *Zümrüt Lab*.
- **Kaplama Varyantları:** Orijinal PBR dokular (`anisotropy` ve `normalScale` iyileştirilmiş) bozulmadan dört yüzey önayarı: *Klasik AK-47*, *Reaver Gece*, *Taktik Mat* ve *Kraliyet Pirinç*.
- **Dinamik Hero Kamera (`src/sahne/kamera.js`):** Tüfek-özel (`tufekKutu`), patlatılmış (`patlatma`) ve tam tezgâh (`sinir`) sınır kutuları ayrı hesaplanır; açık yan panellerin kapladığı piksel alanı telafi edilerek silah daima görünür alanın merkezinde büyük kadrajlanır. Altı açı önayarı (*Oto*, *Vitrin*, *Tezgâh*, *Mekanizma*, *Namlu*, *Üst*) ve `R` ile sıfırlama.
- **Patlatılmış Görünüm & Eğri Oklar (`src/sahne/poz.js`, `src/components/TufekModeli.jsx`):** `PATLATMA_OFSET` vektörleriyle 21 parçanın gerçek eksenlerinde %0–100 açılması ve eksen kılavuz çizgileri (`E` kısayolu). Aktif montaj/söküm adımlarında parabolik kesikli 3D ok, nabızlı hedef yuvası halkası ve uçan adım etiketi.
- **Çakışmasız Etiketleme (`src/sahne/etiketler.js`):** Pool Adjacent Violators (PAVA) 1D çözücü ile üst/alt raylarda çakışmasız numaralı rozetler ve ince SVG lider çizgileri (*Akıllı / Tümü / Hata / Gizli*).
- **İnceleme HUD & Parça Kartı (`VitrinBaslik.jsx`, `VitrinCubugu.jsx`, `ParcaKarti.jsx`):** Tam ekran *İncele* modu (`H` / `Esc`), açılıp kapanabilen yarı saydam cam paneller, 3D parçaya tıklayınca teknik özellik/GA atama kartı ve yakınlaşma, kıyaslama özet kararı. Yerel `@fontsource/barlow-condensed` + `@fontsource/dm-sans` fontları ve satır içi SVG favicon.

## 8. V3 Ağır Silah Yükseltmesi — M249 SAW (24 Parça · 4K PBR)
- **Kaynak & Atıf:** `M249 DIY builds (2)` (`m249__diy_builds_2.glb`, yatay `m249_diy_mod_2` gövdesi), **Nortenko Dmytro** (`https://sketchfab.com/leondp`), Sketchfab (`https://sketchfab.com/3d-models/m249-diy-builds-2-c489c3bf18ee487186469cca48b56c82`), **CC-BY 4.0**. (Orijinal 21 parçalı AK-47 sürümü `main` dalı `v1-claude` etiketinde korunur.)
- **Bölme ve Optimizasyon (`scripts/m249-bol.mjs`):** 96,48 MB'lık kaynak dosyadaki `m249_diy_mod_2` (`66.394` üçgen, `218` bağlantılı topolojik ada) sıfır üçgen kaybıyla **24 gerçek M249 SAW alt montajına** ayrıldı. `+X` namlu ucu, `+Y` yukarı, `+Z` vitrin sağ yüzü olacak şekilde 500 birim boya ölçeklendi. 4K JPEG (4:4:4 `subsampling=0`) albedo + 4K normal + 2K ORM paketlenerek eklentisiz temel glTF 2.0 uyumlu **`public/models/m249.glb` (13,08 MB)** üretildi.
- **Üçlü Materyal Ayrımı:** Gövde (`m249_body`, `OPAQUE`, derinlik sıralama hatasız ve GA kırmızı/turuncu/yeşil emisyon vurgusuna tam uyumlu), 5 optik lens adası (`m249_optic_glass`, `BLEND`, yansıma önleyici yarı saydam cam) ve 2 EOTech nişangâh adası (`m249_reticle`, parlak kırmızı-turuncu ton-eşlemesiz Bloom nişangâhı).
- **24 Parça (4 Aşama):**
  1. *Gövde ve dipçik (1–5):* `receiver`, `stock_tube`, `recoil_spring` (47 yay halkası), `stock_frame`, `buttpad`.
  2. *Namlu ve gaz (6–11):* `barrel`, `gas_regulator`, `gas_block`, `front_sight`, `suppressor`, `heat_shield`.
  3. *Kundak ve çatal ayak (12–18):* `bottom_rail`, `left_rail`, `right_rail`, `foregrip`, `bipod_mount`, `bipod_left`, `bipod_right`.
  4. *Besleme ve optik (19–24):* `feed_tray`, `feed_cover`, `carry_handle`, `holo_sight`, `magnifier`, `ammo_box`.
- **GA Varsayılanları (24 parça için kalibre):** `VARSAYILAN`: `populasyon=70, iterasyon=120, pc=0,9, pm=0,4, elit=1, tohum=42` (<120 ms). `IYI_AYAR`: `100 × 180`. `KOTU_AYAR`: `10 × 5, pc=0,5, pm=0,9, elit=0, ters`. Yuva haritası `8 × 3` dengeli ızgara olarak güncellendi.
- **Kaplama Varyantları:** *Klasik M249* (veya *Klasik AK-47*), *Reaver Gece*, *Kutup Titanyum*, *Kraliyet Pirinç*.
- **Çoklu Silah Cephaneliği (`src/data/silahlar.js`, `UstBar.jsx`):** Üst barda (ve *İncele* modunda) tek tıkla **`M249 SAW` (24 parça · `8×3`)** ⇄ **`AK-47` (21 parça · `7×3`)** ⇄ **`SILVER STRIKE ESTOC®` (24 parça · `8×3`)** geçişi. Her silah kendi 3D modelini (`WeakMap` önbelleği ile anında dönüş), patlatma eksenlerini, kamera açısını, Türkçe yönelme eklerini, lisans atfını, CSV dosya ön ekini ve kendi `Takma` / `Sökme` GA sonuç + kıyaslama geçmişini bağımsız korur.
- **3. Silah — `SILVER STRIKE ESTOC®` (`scripts/estoc-bol.mjs`, `public/models/estoc.glb`):** Arthur Nicaise, Sketchfab (`CC BY-NC 4.0`, ticari olmayan akademik kullanım). 194,70 MB kaynak dosyadaki 77 isimli Blender mesh'i (`186.866` üçgen, sıfır kayıp) 24 gerçek SIG MCX parçasına gruplanıp 3×2K PBR doku seti + şeffaf Lancer şarjör alfa dokusuyla **16,39 MB** temel glTF 2.0 olarak paketlendi (`mag_body` içinden 30 adet pirinç `mag_ammo` mermisi görünür ve patlatmada ayrılır).

