import { useState } from 'react'
import { addDays, estimateDays, daysLeft, status } from '../lib/expiry.js'
import { cleanIngredient } from '../lib/sanitize.js'
import { readReceipt } from '../lib/receipt.js'
import { askPermission, notifyExpiring } from '../lib/notify.js'
import RecipeCard from '../components/RecipeCard.jsx'

// My Kitchen page: fridge list with expiry dates, receipt scanning and favourites.
export default function Kitchen({ items, setItems, favourites, onOpenRecipe, onCookExpiring }) {
  const [name, setName] = useState('')
  const [expiry, setExpiry] = useState('')
  const [scanned, setScanned] = useState(null) // products found on the receipt, waiting for review
  const [progress, setProgress] = useState(null)
  const [message, setMessage] = useState('')

  function addItem(e) {
    e.preventDefault()
    const clean = cleanIngredient(name)
    if (!clean) return
    const date = expiry || addDays(estimateDays(clean))
    setItems([...items, { id: crypto.randomUUID(), name: clean, expiry: date }])
    setName('')
    setExpiry('')
  }

  async function scanReceipt(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setMessage('')
    setProgress(0)
    try {
      const found = await readReceipt(file, setProgress)
      if (found.length === 0) setMessage('No products were recognised. Try a clearer photo or add them by hand.')
      setScanned(found)
    } catch {
      setMessage('The receipt could not be read. Try again or add the products by hand.')
    } finally {
      setProgress(null)
      e.target.value = ''
    }
  }

  function confirmScanned() {
    const newItems = scanned.map((s) => ({ id: crypto.randomUUID(), ...s }))
    setItems([...items, ...newItems])
    setScanned(null)
  }

  async function enableAlerts() {
    const result = await askPermission()
    if (result !== 'granted') {
      setMessage('Notifications are blocked or not supported in this browser.')
      return
    }
    const sent = await notifyExpiring(items)
    if (sent.length > 0) setMessage('Alert sent for: ' + sent.join(', '))
    else setMessage('Alerts are on. Nothing expires today or tomorrow.')
  }

  const sorted = [...items].sort((a, b) => a.expiry.localeCompare(b.expiry))
  const expiring = sorted.filter((i) => daysLeft(i.expiry) <= 3)

  return (
    <section>
      <h1>My Kitchen</h1>

      <div className="panel">
        <h2>📷 Scan a receipt</h2>
        <p className="subtitle">Take a photo of your supermarket receipt. It is read on your device and never uploaded.</p>
        <input type="file" accept="image/*" capture="environment" onChange={scanReceipt} aria-label="Receipt photo" />
        {progress !== null && <p>Reading receipt… {progress}%</p>}
        {scanned && scanned.length > 0 && (
          <div className="review">
            <h3>Check the products before saving</h3>
            {scanned.map((s, idx) => (
              <div key={s.name} className="row">
                <span className="grow">{s.name}</span>
                <input
                  type="date"
                  value={s.expiry}
                  onChange={(e) => setScanned(scanned.map((x, j) => (j === idx ? { ...x, expiry: e.target.value } : x)))}
                />
                <button className="btn" onClick={() => setScanned(scanned.filter((_, j) => j !== idx))}>Remove</button>
              </div>
            ))}
            <button className="btn primary" onClick={confirmScanned}>Save {scanned.length} products</button>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>➕ Add a product by hand</h2>
        <form onSubmit={addItem} className="row">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. milk" aria-label="Product" maxLength={40} />
          <input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} aria-label="Expiry date (optional)" />
          <button className="btn" type="submit">Add</button>
        </form>
        <p className="hint">If you leave the date empty, FridgeChef estimates it.</p>
      </div>

      <div className="panel">
        <div className="row space">
          <h2>🧊 My fridge ({items.length})</h2>
          <button className="btn" onClick={enableAlerts}>🔔 Expiry alerts</button>
        </div>
        {message && <p className="error">{message}</p>}
        {sorted.length === 0 && <p className="empty">Your fridge is empty. Scan a receipt or add a product.</p>}
        <ul className="fridge">
          {sorted.map((item) => {
            const left = daysLeft(item.expiry)
            return (
              <li key={item.id} className={`item ${status(item.expiry)}`}>
                <span className="grow">{item.name}</span>
                <span>{left < 0 ? 'Expired' : left === 0 ? 'Expires today' : `${left} day${left === 1 ? '' : 's'} left`}</span>
                <button className="link" onClick={() => setItems(items.filter((i) => i.id !== item.id))} aria-label={`Remove ${item.name}`}>Remove</button>
              </li>
            )
          })}
        </ul>
        {expiring.length > 0 && (
          <button className="btn primary" onClick={() => onCookExpiring(expiring.map((i) => i.name).slice(0, 5))}>
            What can I cook with what expires soon?
          </button>
        )}
      </div>

      <div className="panel">
        <h2>★ Favourite recipes</h2>
        {favourites.length === 0 && <p className="empty">No favourites yet.</p>}
        <div className="grid">
          {favourites.map((m) => <RecipeCard key={m.idMeal} meal={m} total={0} onOpen={onOpenRecipe} />)}
        </div>
      </div>
    </section>
  )
}
