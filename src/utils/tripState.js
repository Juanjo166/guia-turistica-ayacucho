export function normalizeTripItems(items, days) {
  return Array.from({ length: days }, (_, index) => items
    .filter((item) => Number(item.day_number) === index + 1)
    .sort((first, second) => first.position - second.position)
    .map((item, position) => ({ ...item, day_number: index + 1, position }))).flat()
}

export function moveTripItem(items, days, itemId, targetDay, targetIndex) {
  if (targetDay < 1 || targetDay > days) return normalizeTripItems(items, days)
  const item = items.find((entry) => entry.id === itemId)
  if (!item) return normalizeTripItems(items, days)
  const without = items.filter((entry) => entry.id !== itemId)
  const target = without.filter((entry) => Number(entry.day_number) === targetDay).sort((a, b) => a.position - b.position)
  target.splice(Math.max(0, Math.min(targetIndex, target.length)), 0, { ...item, day_number: targetDay })
  const positionedTarget = target.map((entry, position) => ({ ...entry, position }))
  return normalizeTripItems([...without.filter((entry) => Number(entry.day_number) !== targetDay), ...positionedTarget], days)
}

export function hasItemsAfterDay(items, days) {
  return items.some((item) => Number(item.day_number) > days)
}
