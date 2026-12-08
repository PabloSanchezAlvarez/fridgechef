// Tier 3: TheMealDB free REST API (test key "1").
const API = 'https://www.themealdb.com/api/json/v1/1'
const MAX_VARIANTS = 6

// TheMealDB only finds EXACT ingredient names ("Yogurt" is different from
// "Greek Yogurt" or "Natural Yoghurt"). To find more recipes we download the
// list of all ingredient names once and search every name that contains the
// word the user typed (also with British/American spellings).
let ingredientNames = null

async function getIngredientNames() {
  if (!ingredientNames) {
    const res = await fetch(`${API}/list.php?i=list`)
    if (!res.ok) throw new Error('API error')
    const data = await res.json()
    ingredientNames = (data.meals || []).map((m) => m.strIngredient).filter(Boolean)
  }
  return ingredientNames
}

function spellings(term) {
  const words = new Set([term])
  words.add(term.replace('yoghurt', 'yogurt'))
  words.add(term.replace('yogurt', 'yoghurt'))
  if (term.endsWith('oes')) words.add(term.slice(0, -2)) // tomatoes -> tomato
  else if (term.endsWith('s')) words.add(term.slice(0, -1)) // eggs -> egg
  return [...words]
}

async function expand(term) {
  try {
    const names = await getIngredientNames()
    const words = spellings(term)
    const matches = names
      .filter((n) => words.some((w) => n.toLowerCase().includes(w)))
      .sort((a, b) => a.length - b.length) // most general names first
      .slice(0, MAX_VARIANTS)
    return matches.length > 0 ? matches : [term]
  } catch {
    return [term] // if the list cannot be loaded, search the word as it is
  }
}

async function filterByIngredient(name) {
  const res = await fetch(`${API}/filter.php?i=${encodeURIComponent(name.replace(/ /g, '_'))}`)
  if (!res.ok) throw new Error('API error')
  const data = await res.json()
  return data.meals || []
}

// Searches each ingredient (and its variants), then ranks the recipes by how
// many of the user's ingredients they use.
export async function searchByIngredients(ingredients) {
  const perIngredient = await Promise.all(
    ingredients.map(async (ing) => {
      const variants = await expand(ing)
      const lists = await Promise.allSettled(variants.map(filterByIngredient))
      const ok = lists.filter((l) => l.status === 'fulfilled')
      if (ok.length === 0) throw new Error('API error')
      const meals = new Map()
      ok.forEach((l) => l.value.forEach((m) => meals.set(m.idMeal, m)))
      return [...meals.values()]
    }),
  )
  const byId = new Map()
  perIngredient.forEach((meals, i) => {
    meals.forEach((m) => {
      const entry = byId.get(m.idMeal) || { ...m, matches: [] }
      entry.matches.push(ingredients[i])
      byId.set(m.idMeal, entry)
    })
  })
  return [...byId.values()].sort((a, b) => b.matches.length - a.matches.length)
}

const recipeCache = new Map()

export async function getRecipe(id) {
  if (recipeCache.has(id)) return recipeCache.get(id)
  const res = await fetch(`${API}/lookup.php?i=${encodeURIComponent(id)}`)
  if (!res.ok) throw new Error('API error')
  const data = await res.json()
  const meal = data.meals?.[0]
  if (!meal) return null
  const ingredients = []
  const ingredientNames = []
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`]
    if (name && name.trim()) {
      ingredientNames.push(name.trim().toLowerCase())
      ingredients.push(`${meal[`strMeasure${i}`] || ''} ${name}`.trim())
    }
  }
  const recipe = { id: meal.idMeal, name: meal.strMeal, image: meal.strMealThumb, category: meal.strCategory || 'Other', instructions: meal.strInstructions, ingredients, ingredientNames }
  recipeCache.set(id, recipe)
  return recipe
}

// Relevance ranking (TheMealDB does not say how much of each ingredient is used,
// so we estimate how important the user's ingredients are):
//   1. recipes that use more of the user's ingredients
//   2. recipes whose NAME contains the ingredient (e.g. "Yogurt Cake")
//   3. ingredient listed earlier in the recipe (1st = most important)
//   4. fewer ingredients in total (easier to cook with what you have)
const MAX_DETAILS = 30
const MAIN_POSITION = 3 // listed in the first 3 ingredients = main ingredient

export async function rankByRelevance(meals, ingredients) {
  const top = meals.slice(0, MAX_DETAILS)
  const details = await Promise.allSettled(top.map((m) => getRecipe(m.idMeal)))
  return top
    .map((m, i) => {
      const r = details[i].status === 'fulfilled' ? details[i].value : null
      if (!r) return { ...m, total: 99, main: [], pos: 99, nameMatch: false, category: 'Other' }
      let pos = 99
      const main = []
      let nameMatch = false
      ingredients.forEach((ing) => {
        const words = spellings(ing)
        const p = r.ingredientNames.findIndex((n) => words.some((w) => n.includes(w)))
        if (p >= 0) pos = Math.min(pos, p)
        const inName = words.some((w) => r.name.toLowerCase().includes(w))
        if (inName) nameMatch = true
        if ((p >= 0 && p < MAIN_POSITION) || inName) main.push(ing)
      })
      return { ...m, total: r.ingredientNames.length, main, pos, nameMatch, category: r.category }
    })
    .sort(
      (a, b) =>
        b.matches.length - a.matches.length ||
        Number(b.nameMatch) - Number(a.nameMatch) ||
        a.pos - b.pos ||
        a.total - b.total,
    )
}
