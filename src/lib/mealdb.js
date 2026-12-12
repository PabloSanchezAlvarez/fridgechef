// Tier 3: TheMealDB free REST API (test key "1").
const API = 'https://www.themealdb.com/api/json/v1/1'

// Gets the recipes that use ONE ingredient.
async function recipesWith(ingredient) {
  // TheMealDB uses _ instead of spaces, e.g. chicken_breast
  const response = await fetch(`${API}/filter.php?i=${ingredient.replaceAll(' ', '_')}`)
  const data = await response.json()
  return data.meals || [] // the API returns null when nothing is found
}

// Searches every ingredient and counts how many of them each recipe uses.
// Recipes that use more of the user's ingredients are shown first.
export async function searchByIngredients(ingredients) {
  const recipes = {} // recipe id -> recipe with a list of matching ingredients

  for (const ingredient of ingredients) {
    const meals = await recipesWith(ingredient)
    for (const meal of meals) {
      if (!recipes[meal.idMeal]) {
        recipes[meal.idMeal] = { ...meal, matches: [] }
      }
      recipes[meal.idMeal].matches.push(ingredient)
    }
  }

  const list = Object.values(recipes)
  list.sort((a, b) => b.matches.length - a.matches.length)
  return list
}

// Gets the full recipe (ingredients and instructions) of one meal.
export async function getRecipe(id) {
  const response = await fetch(`${API}/lookup.php?i=${id}`)
  const data = await response.json()
  const meal = data.meals[0]

  // TheMealDB stores the ingredients in 20 fields: strIngredient1 ... strIngredient20
  const ingredients = []
  for (let i = 1; i <= 20; i++) {
    const name = meal['strIngredient' + i]
    const measure = meal['strMeasure' + i]
    if (name) ingredients.push(measure + ' ' + name)
  }

  return {
    id: meal.idMeal,
    name: meal.strMeal,
    image: meal.strMealThumb,
    instructions: meal.strInstructions,
    ingredients: ingredients,
  }
}
