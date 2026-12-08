// Browser Notifications API (native device feature, LO3).
import { daysLeft } from './expiry.js'

export async function askPermission() {
  if (!('Notification' in window)) return 'unsupported'
  return Notification.requestPermission()
}

// Shows one notification with the products that expire today or tomorrow.
export function notifyExpiring(items) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  const soon = items.filter((i) => daysLeft(i.expiry) <= 1)
  if (soon.length === 0) return
  new Notification('FridgeChef: food expiring soon', {
    body: soon.map((i) => i.name).join(', ') + ' – find a recipe before it goes off!',
    icon: '/logo.svg',
  })
}
