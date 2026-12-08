// Estimated shelf life (in days) for common products.
// Receipts do not show expiry dates, so FridgeChef estimates them.
const SHELF_LIFE = {
  milk: 7, cream: 7, yogurt: 10, cheese: 21, butter: 30, eggs: 21,
  chicken: 2, beef: 3, pork: 3, mince: 2, fish: 2, salmon: 2, ham: 5, bacon: 7,
  bread: 4, lettuce: 5, spinach: 4, tomato: 6, cucumber: 7, pepper: 7,
  mushroom: 5, carrot: 21, onion: 30, potato: 30, garlic: 60, broccoli: 5,
  apple: 21, banana: 5, lemon: 21, orange: 14, strawberry: 3,
  rice: 365, pasta: 365, beans: 365, flour: 180,
}
const DEFAULT_DAYS = 7

export function estimateDays(product) {
  const name = product.toLowerCase()
  const key = Object.keys(SHELF_LIFE).find((k) => name.includes(k))
  return key ? SHELF_LIFE[key] : DEFAULT_DAYS
}

export function addDays(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10) // YYYY-MM-DD
}

export function daysLeft(expiry) {
  const today = new Date(new Date().toISOString().slice(0, 10))
  const end = new Date(expiry)
  return Math.round((end - today) / 86400000)
}

// green = more than 3 days, amber = 2-3 days, red = 1 day or less
export function status(expiry) {
  const left = daysLeft(expiry)
  if (left <= 1) return 'red'
  if (left <= 3) return 'amber'
  return 'green'
}
