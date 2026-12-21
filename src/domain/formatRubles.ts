const wholeRubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
})

const rublesWithKopecks = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
})

export function formatRubles(kopecks: number): string {
  const format = kopecks % 100 === 0 ? wholeRubles : rublesWithKopecks
  return format.format(kopecks / 100)
}
