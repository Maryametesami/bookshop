import HomePage from "./pages/HomePage"
import BooksPage from "./pages/BooksPage"
import Books from "./pages/Books"
import BookPage from "./pages/BookPage"
import CartPage from "./pages/CartPage"
import CategoriesPage from "./pages/CategoriesPage"
import FavoritesPage from "./pages/FavoritesPage"
import NotFoundPage from "./pages/NotFoundPage"
import Layout from "./components/Layout"
import { Routes,Route } from 'react-router'
import './App.css'

function App() {

  return (
    <>
     
        <Routes>
          <Route element={<Layout/>}>
            <Route path="/" element={<HomePage/>}/>
            <Route path="/books" element={<BooksPage/>}/>
            <Route path="/books2" element={<Books/>}/>
            <Route path="/categories/:slug" element={<CategoriesPage/>}/>
            <Route path="/books/:id" element={<BookPage/>}/>
            <Route path="/favorites" element={<FavoritesPage/>}/>
            <Route path="/cart" element={<CartPage/>}/>
            <Route path="*" element={<NotFoundPage/>}/>
          </Route>
          

        </Routes>
  
    </>

 
  )
}

export default App
