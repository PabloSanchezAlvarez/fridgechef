export default function RecipeCard({ meal, total, onOpen }) {
  return (
    <button className="card" onClick={() => onOpen(meal.idMeal)}>
      <img src={meal.strMealThumb} alt={meal.strMeal} loading="lazy" />
      <span className="card-title">{meal.strMeal}</span>
      {total > 0 && (
        <span className="badge">
          {meal.main?.length > 0 ? `Main ingredient: ${meal.main.join(', ')}` : `Uses: ${meal.matches.join(', ')}`}
          {meal.total && meal.total < 99 ? ` · ${meal.total} ingredients` : ''}
          {meal.category && meal.category !== 'Other' ? ` · ${meal.category}` : ''}
        </span>
      )}
    </button>
  )
}
