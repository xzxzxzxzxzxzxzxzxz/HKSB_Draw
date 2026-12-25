export function weightedPick(items, getWeight = (item) => item.weight ?? 1) {
  if (!items || items.length === 0) return null;

  let total = 0;
  for (const item of items) {
    total += Math.max(0, getWeight(item));
  }

  if (total <= 0) {
    return items[Math.floor(Math.random() * items.length)];
  }

  let r = Math.random() * total;
  for (const item of items) {
    r -= Math.max(0, getWeight(item));
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}