// One recipe card: photo, name and which of the user's ingredients it uses.
export default function RecipeCard({ meal, total, onOpen }) {
  return (
    <button className="card" onClick={() => onOpen(meal.idMeal)}>
      <img src={meal.strMealThumb} alt={meal.strMeal} loading="lazy" />
      <span className="card-title">{meal.strMeal}</span>
      {total > 0 && (
        <span className="badge">
          Uses {meal.matches.length} of {total}: {meal.matches.join(', ')}
        </span>
      )}
    </button>
  )
}
