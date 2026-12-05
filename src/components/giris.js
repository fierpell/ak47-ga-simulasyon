export const giris = (sira) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay: sira * 0.07, ease: [0.2, 0.7, 0.2, 1] },
})
