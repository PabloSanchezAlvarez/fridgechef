import { useState } from 'react'
import { searchByIngredients, rankByRelevance } from '../lib/mealdb.js'
import { cleanIngredient } from '../lib/sanitize.js'
import RecipeCard from '../components/RecipeCard.jsx'

// Home page: search recipes using the ingredients the user already has.
export default function Home({ ingredients, setIngredients, onOpenRecipe }) {
  const [text, setText] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mainOnly, setMainOnly] = useState(true)
  const [category, setCategory] = useState('All')

  function addIngredient(e) {
    e.preventDefault()
    const clean = cleanIngredient(text)
    if (clean && !ingredients.includes(clean) && ingredients.length < 5) {
      setIngredients([...ingredients, clean])
    }
    setText('')
  }

  async function search() {
    if (ingredients.length === 0) return
    setLoading(true)
    setError('')
    try {
      const found = await searchByIngredients(ingredients)
      setResults(await rankByRelevance(found, ingredients))
      setCategory('All')
    } catch {
      setError('Recipes could not be loaded. Check your internet connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const categories = results ? ['All', ...new Set(results.map((m) => m.category))] : []
  const shown =
    results &&
    results
      .filter((m) => !mainOnly || m.main.length > 0)
      .filter((m) => category === 'All' || m.category === category)

  return (
    <section>
      <h1>What's in your fridge?</h1>
      <p className="subtitle">Add up to 5 ingredients and FridgeChef will find recipes that use them.</p>

      <form onSubmit={addIngredient} className="row">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. chicken"
          aria-label="Ingredient"
          maxLength={40}
        />
        <button className="btn" type="submit">Add</button>
      </form>

      <div className="tags">
        {ingredients.map((ing) => (
          <span key={ing} className="tag">
            {ing}
            <button onClick={() => setIngredients(ingredients.filter((i) => i !== ing))} aria-label={`Remove ${ing}`}>×</button>
          </span>
        ))}
      </div>

      <button className="btn primary" onClick={search} disabled={ingredients.length === 0 || loading}>
        {loading ? 'Searching…' : 'Find recipes'}
      </button>

      {error && <p className="error">{error}</p>}
      {results && results.length > 0 && (
        <label className="check">
          <input type="checkbox" checked={mainOnly} onChange={(e) => setMainOnly(e.target.checked)} />
          Only recipes where my ingredients are a main ingredient
        </label>
      )}
      {results && results.length > 0 && (
        <label className="check">
          Type of dish:
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      )}
      {shown && shown.length === 0 && <p className="empty">No recipes found. Try another ingredient{mainOnly ? ' or untick the filter' : ''}.</p>}
      {shown && shown.length > 0 && (
        <div className="grid">
          {shown.map((m) => (
            <RecipeCard key={m.idMeal} meal={m} total={ingredients.length} onOpen={onOpenRecipe} />
          ))}
        </div>
      )}
    </section>
  )
}
