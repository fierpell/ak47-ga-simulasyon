export const VARSAYILAN = {
  populasyon: 60,
  iterasyon: 100,
  caprazlamaOrani: 0.9,
  mutasyonOrani: 0.4,
  elitSayisi: 1,
  secim: 'turnuva',
  turnuvaBoyutu: 3,
  caprazlamaTipi: 'pmx',
  mutasyonTipi: 'ekleme',
  tohum: 42,
}

export const IYI_AYAR = {
  ...VARSAYILAN,
  populasyon: 80,
  iterasyon: 150,
  caprazlamaOrani: 0.9,
  mutasyonOrani: 0.4,
  elitSayisi: 1,
}

export const KOTU_AYAR = {
  ...VARSAYILAN,
  populasyon: 10,
  iterasyon: 5,
  caprazlamaOrani: 0.5,
  mutasyonOrani: 0.9,
  elitSayisi: 0,
  caprazlamaTipi: 'pmx',
  mutasyonTipi: 'ters',
}
