import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { adminLogout } from '../redux/Slices/adminSlice'
import './admin.css'

const navigation = [
  { label: 'Dashboard', path: '/admin', icon: '⌂' },
  { label: 'Products', path: '/admin/products', icon: '▦' },
  { label: 'Users', path: '/admin/users', icon: '♙' },
  { label: 'Orders', path: '/admin/orders', icon: '▤' }
]

const AdminDashboard = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const admin = useSelector(state => state.admin.admin)

  const handleLogout = () => {
    dispatch(adminLogout())
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <NavLink className="admin-brand" to="/admin">
          <span className="admin-brand-mark">G</span>
          <span>Glow Theory<small>ADMIN CONSOLE</small></span>
        </NavLink>
        <p className="admin-nav-label">MANAGE STORE</p>
        <nav className="admin-nav" aria-label="Admin navigation">
          {navigation.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <span className="admin-avatar">{admin?.name?.charAt(0)?.toUpperCase() || 'A'}</span>
          <span className="admin-sidebar-user">{admin?.name || 'Administrator'}<small>Administrator</small></span>
          <button type="button" className="admin-logout-button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <div>
            <span className="admin-header-overline">GLOW THEORY / ADMIN</span>
            <p>Store management</p>
          </div>
          <div className="admin-header-user">
            <span className="admin-avatar">{admin?.name?.charAt(0)?.toUpperCase() || 'A'}</span>
            <span>{admin?.name || 'Administrator'}</span>
          </div>
        </header>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard