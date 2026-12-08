import { useEffect, useState } from 'react'
import { getRecipe } from '../lib/mealdb.js'

export default function RecipeModal({ id, onClose, isFavourite, onToggleFavourite }) {
  const [recipe, setRecipe] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getRecipe(id).then(setRecipe).catch(() => setError('Could not load the recipe. Check your internet connection.'))
  }, [id])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        {error && <p className="error">{error}</p>}
        {!recipe && !error && <p>Loading…</p>}
        {recipe && (
          <>
            <img src={recipe.image} alt={recipe.name} className="modal-img" />
            <h2>{recipe.name}</h2>
            <button className="btn" onClick={() => onToggleFavourite({ idMeal: recipe.id, strMeal: recipe.name, strMealThumb: recipe.image })}>
              {isFavourite ? '★ Saved in favourites' : '☆ Save to favourites'}
            </button>
            <h3>Ingredients</h3>
            <ul>{recipe.ingredients.map((ing) => <li key={ing}>{ing}</li>)}</ul>
            <h3>Instructions</h3>
            <p className="instructions">{recipe.instructions}</p>
          </>
        )}
      </div>
    </div>
  )
}
