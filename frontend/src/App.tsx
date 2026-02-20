import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Dashboard from './Pages/Dashboard'
import Login from './Pages/Login'
import ProtectedRoute from './components/Others/ProtectedRoute'
import Home from './Pages/Home'
import Bookpage from './Pages/Bookpage'
import Mybooks from './components/Bookcomponents/Mybooks'
import CreatingBook from './components/Bookcomponents/CreatingBook'
import UpdatingBook from './components/Bookcomponents/UpdatingBook'
import Bookdisplay from './components/Bookcomponents/Bookdisplay'
import Bookdetails from './components/Bookcomponents/Bookdetails'
import Profile from './components/Usercomponents/Profile'
function App() {

  return (
    <BrowserRouter>
    <Routes>
      <Route path='/' element={<Login/>}/>
      <Route path='/library' element={<ProtectedRoute><Dashboard/></ProtectedRoute>}>
        <Route index element={<Home/>}/>
        <Route path='/library/profile' element={<Profile/>}/>
        <Route path='/library/reading-books' element={<Bookpage/>}/>
        <Route path='/library/home' element={<Home/>}/>
        <Route path='/library/my-books' element={<Mybooks/>}/>
        <Route path='/library/my-books/creating-new-book' element={<CreatingBook/>}/>
        <Route path='/library/book-details/:bookId/:bookslug/' element={<Bookdetails/>}/>
        <Route path='/library/display-book/:bookId/:bookslug/' element={<Bookdisplay/>}/>
        <Route path='/library/my-books/book-update/:bookslug/:bookId' element={<UpdatingBook/>}/>
        <Route path='/library/my-favourite-books' element={<Home/>}/>
      </Route>
    </Routes>
    </BrowserRouter>
  )
}

export default App
