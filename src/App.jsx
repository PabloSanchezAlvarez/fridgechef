import { useEffect, useState } from 'react'
import Home from './pages/Home.jsx'
import Kitchen from './pages/Kitchen.jsx'
import RecipeModal from './components/RecipeModal.jsx'
import { load, save } from './lib/storage.js'
import { notifyExpiring } from './lib/notify.js'
import './App.css'

// Tier 1 (presentation): two pages in the navigation menu, Home and My Kitchen.
export default function App() {
  const [page, setPage] = useState('home')
  const [ingredients, setIngredients] = useState([])
  const [items, setItems] = useState(() => load('fc-items', []))
  const [favourites, setFavourites] = useState(() => load('fc-favourites', []))
  const [openId, setOpenId] = useState(null)

  useEffect(() => save('fc-items', items), [items])
  useEffect(() => save('fc-favourites', favourites), [favourites])

  // When the app opens, warn about products that expire today or tomorrow.
  useEffect(() => {
    notifyExpiring(load('fc-items', []))
  }, [])

  function toggleFavourite(meal) {
    setFavourites((favs) =>
      favs.some((f) => f.idMeal === meal.idMeal) ? favs.filter((f) => f.idMeal !== meal.idMeal) : [...favs, meal],
    )
  }

  function cookExpiring(names) {
    setIngredients(names)
    setPage('home')
  }

  return (
    <>
      <header className="topbar">
        <span className="logo"><img src="/logo.svg" alt="" width="36" height="36" /> FridgeChef</span>
        <nav>
          <button className={page === 'home' ? 'active' : ''} onClick={() => setPage('home')}>Home</button>
          <button className={page === 'kitchen' ? 'active' : ''} onClick={() => setPage('kitchen')}>My Kitchen</button>
        </nav>
      </header>

      <main>
        {page === 'home' ? (
          <Home ingredients={ingredients} setIngredients={setIngredients} onOpenRecipe={setOpenId} />
        ) : (
          <Kitchen items={items} setItems={setItems} favourites={favourites} onOpenRecipe={setOpenId} onCookExpiring={cookExpiring} />
        )}
      </main>

      <footer>FridgeChef – reducing food waste in Ireland · Recipes from TheMealDB</footer>

      {openId && (
        <RecipeModal
          id={openId}
          onClose={() => setOpenId(null)}
          isFavourite={favourites.some((f) => f.idMeal === openId)}
          onToggleFavourite={toggleFavourite}
        />
      )}
    </>
  )
}
