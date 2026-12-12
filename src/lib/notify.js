// Browser Notifications API (native device feature, LO3).
import { daysLeft } from './expiry.js'

export async function askPermission() {
  if (!('Notification' in window)) return 'unsupported'
  return Notification.requestPermission()
}

// Shows one notification with the products that expire today or tomorrow.
// Returns the names of those products (empty list if nothing was sent).
export async function notifyExpiring(items) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return []
  const soon = items.filter((i) => daysLeft(i.expiry) <= 1)
  if (soon.length === 0) return []
  const names = soon.map((i) => i.name)
  const title = 'FridgeChef: food expiring soon'
  const options = { body: names.join(', ') + ' – find a recipe before it goes off!', icon: '/logo.svg' }
  try {
    // Phones need a service worker to show notifications.
    if ('serviceWorker' in navigator) {
      await navigator.serviceWorker.register('/sw.js')
      const registration = await navigator.serviceWorker.ready
      await registration.showNotification(title, options)
    } else {
      new Notification(title, options)
    }
  } catch {
    return []
  }
  return names
}
