
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, useNavigate } from 'react-router-dom'
import { adminLogin } from '../redux/Slices/adminSlice'
import { getUsers } from '../services/userService'

const AdminLogin = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const admin = useSelector(state => state.admin.admin)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  if (admin?.role === 'admin') {
    return <Navigate to="/admin" replace />
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const response = await getUsers()
      const user = response.data.find(account =>
        account.email?.toLowerCase() === email.trim().toLowerCase() &&
        account.password === password &&
        account.role === 'admin' &&
        !account.blocked
      )

      if (!user) {
        setMessage('Invalid admin credentials')
        return
      }

      dispatch(adminLogin({
        id: user.id,
        name: user.name,
        email: user.email,
        role: 'admin'
      }))
      navigate('/admin', { replace: true })
    } catch (requestError) {
      setMessage(
        requestError.response?.data?.message ||
        requestError.message ||
        'Unable to sign in. Check that the server is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={handleLogin}>
        <span className="admin-eyebrow">GLOW THEORY</span>
        <h1>Admin sign in</h1>
        <p>Use an administrator account to manage the store.</p>

        <label htmlFor="admin-email">Email</label>
        <input
          id="admin-email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={event => setEmail(event.target.value)}
          required
        />

        <label htmlFor="admin-password">Password</label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={event => setPassword(event.target.value)}
          required
        />

        {message && <p className="admin-error" role="alert">{message}</p>}

        <button className="admin-primary-button" type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </main>
  )
}

export default AdminLogin
