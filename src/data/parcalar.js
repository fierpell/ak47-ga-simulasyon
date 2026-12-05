const sokmeHesapla = (takmaSuresi) => Math.round(takmaSuresi * 0.7 * 2) / 2

const ham = [
  [1, 'receiver', 'Gövde', 1, [], 'el', 'üst', 5],
  [2, 'barrel', 'Namlu', 1, ['receiver'], 'pres', 'ön', 12],
  [3, 'rear_sight_block', 'Gez yuvası', 2, ['barrel'], 'zımba', 'üst', 6],
  [4, 'rear_sight_leaf', 'Gez', 2, ['rear_sight_block'], 'zımba', 'üst', 4],
  [5, 'gas_block', 'Gaz bloğu', 2, ['barrel'], 'zımba', 'üst', 6],
  [6, 'front_sight', 'Arpacık', 2, ['barrel'], 'zımba', 'ön', 6],
  [7, 'muzzle_brake', 'Namlu freni', 2, ['front_sight'], 'el', 'ön', 3],
  [8, 'trigger', 'Tetik grubu', 3, ['receiver'], 'zımba', 'yan', 7],
  [9, 'safety', 'Emniyet kolu', 3, ['trigger'], 'zımba', 'yan', 4],
  [10, 'trigger_guard', 'Tetik korkuluğu', 3, ['receiver'], 'tornavida', 'alt', 5],
  [11, 'mag_catch', 'Şarjör mandalı', 3, ['trigger_guard'], 'zımba', 'alt', 4],
  [12, 'pistol_grip', 'Kabza', 3, ['trigger_guard'], 'tornavida', 'alt', 5],
  [13, 'stock', 'Dipçik', 3, ['receiver'], 'tornavida', 'arka', 6],
  [14, 'lower_handguard', 'Alt el kundağı', 3, ['barrel', 'rear_sight_block'], 'el', 'alt', 4],
  [15, 'cleaning_rod', 'Temizleme çubuğu', 4, ['front_sight', 'lower_handguard'], 'el', 'ön', 2],
  [16, 'gas_tube', 'Gaz borusu', 4, ['gas_block', 'rear_sight_block'], 'el', 'üst', 4],
  [17, 'upper_handguard', 'Üst el kundağı', 4, ['gas_tube', 'lower_handguard'], 'el', 'üst', 3],
  [18, 'handguard_latch', 'El kundağı mandalı', 4, ['upper_handguard'], 'el', 'yan', 2],
  [19, 'bolt', 'Sürgü', 4, ['receiver', 'trigger', 'gas_tube'], 'el', 'üst', 5],
  [20, 'dust_cover', 'Toz kapağı', 4, ['bolt'], 'el', 'üst', 3],
  [21, 'magazine', 'Şarjör', 4, ['mag_catch', 'dust_cover'], 'el', 'alt', 2],
]

export const PARCALAR = ham.map(([no, id, ad, asama, onKosul, alet, yon, takmaSuresi]) => ({
  no,
  id,
  ad,
  asama,
  onKosul,
  alet,
  yon,
  takmaSuresi,
  sokmeSuresi: sokmeHesapla(takmaSuresi),
}))

export const ASAMALAR = {
  1: 'Ana gövde',
  2: 'Namlu grubu',
  3: 'Tetik ve kundak',
  4: 'Saha sökme',
}

export const SABITLER = {
  ALET_DEGISIMI: 4,
  YON_DEGISIMI: 2,
  SIRA_IHLALI: 25,
  YANLIS_YUVA: 30,
}
