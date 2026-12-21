const photoPositions = new Map<string, string>([
  ['Труба НПВХ для наружной канализации SN4 Ду110, 3 м', '0% 0%'],
  ['Труба НПВХ SN4 Ду110, 2 м', '0% 0%'],
  ['Отвод DN110 45°', '50% 0%'],
  ['Отвод DN110 87°', '100% 0%'],
  ['Тройник DN110 45°', '0% 50%'],
  ['Муфта DN110', '50% 50%'],
  ['Заглушка DN110', '100% 50%'],
  ['Труба DN160, 3 м', '0% 100%'],
  ['Клапан обратный DN110', '50% 100%'],
  ['Тройник DN160/110 45°', '100% 100%'],
])

export function previewPhotoPosition(clientName: string) {
  return photoPositions.get(clientName)
}
