
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../redux/Slices/authSlice'
import Icon from './Icon'

function Navbar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [showSearch, setShowSearch] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [search, setSearch] = useState('')
  const lastSearchTime = useRef(0)
  const profileMenuRef = useRef(null)

  const { user, isAuthenticated } = useSelector(
    state => state.auth
  )
  const admin = useSelector(state => state.admin.admin)
  const cartCount = useSelector(state =>
    state.cart.items.reduce((count, item) => count + item.quantity, 0)
  )

  const handleLogout = () => {
    dispatch(logout())
    setShowProfileMenu(false)
    navigate('/login')
  }

  useEffect(() => {
    if (!showProfileMenu) {
      return undefined
    }

    const closeOnOutsideClick = event => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setShowProfileMenu(false)
      }
    }
    const closeOnEscape = event => {
      if (event.key === 'Escape') {
        setShowProfileMenu(false)
      }
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)

    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [showProfileMenu])

  const handleSearch = (e) => {
    e.preventDefault()

    const trimmedSearch = search.trim()
    const now = Date.now()

    if (!trimmedSearch || now - lastSearchTime.current < 500) {
      return
    }

    lastSearchTime.current = now
    navigate(`/products?search=${encodeURIComponent(trimmedSearch)}`)
    setSearch('')
    setShowSearch(false)
  }

  return (
    <nav className="navbar">

      <Link to="/" className="navbar-logo">
        <img src="/logo.jpg" alt="Logo" />
        <span>GLOW THEORY</span>
      </Link>

      <div className="navbar-links">

        <Link to="/">Home</Link>
        <Link to="/products">Shop</Link>

        {isAuthenticated ? (
          <div className="profile-menu-container" ref={profileMenuRef}>
            <button
              className="profile-menu-toggle"
              type="button"
              aria-expanded={showProfileMenu}
              aria-controls="profile-menu"
              onClick={() => setShowProfileMenu(isOpen => !isOpen)}
            >
              <Icon name="user" />
              <span>Profile</span>
            </button>
            {showProfileMenu && (
              <div className="profile-menu" id="profile-menu">
                <p className="profile-menu-name">Hi, {user?.name}</p>
                <Link
                  className="profile-menu-link"
                  to="/orders"
                  onClick={() => setShowProfileMenu(false)}
                >
                  <Icon name="orders" />
                  My Orders
                </Link>
                <Link
                  className="profile-menu-link"
                  to={admin?.role === 'admin' ? '/admin' : '/admin/login'}
                  onClick={() => setShowProfileMenu(false)}
                >
                  <Icon name="user" />
                  {admin?.role === 'admin' ? 'Admin Dashboard' : 'Admin Login'}
                </Link>
                <button className="profile-menu-logout" type="button" onClick={handleLogout}>
                  <Icon name="logout" />
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}

        <Link className="navbar-icon-link" to="/cart">
          <span className="navbar-icon-wrap">
            <Icon name="cart" />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </span>
          <span>Cart</span>
        </Link>
        <Link className="navbar-icon-link" to="/wishlist">
          <Icon name="heart" />
          <span>Wishlist</span>
        </Link>

        {/* Search Icon */}
        <button
          className="search-icon"
          type="button"
          aria-label="Search products"
          aria-expanded={showSearch}
          onClick={() => setShowSearch(!showSearch)}
        >
          <Icon name="search" />
        </button>

      </div>

      {/* Search Input */}
      {showSearch && (
        <form className="navbar-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />

          <button type="submit">Search</button>
        </form>
      )}

    </nav>
  )
}

export default Navbar
