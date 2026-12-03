
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { getUsers, updateUserPassword } from '../services/userService'
import { login } from '../redux/Slices/authSlice'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isResettingPassword, setIsResettingPassword] = useState(false)

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    try {
      const response = await getUsers()

      const user = response.data.find(
        user => user.email === email && user.password === password
      )

      if (!user) {
        setMessage('Invalid email or password')
        return
      }

      dispatch(login({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || 'customer',
        blocked: user.blocked === true || user.isBlocked === true
      }))

      navigate(
        location.state?.from?.pathname ||
        (user.role === 'admin' ? '/admin/login' : '/')
      )

    } catch {
      setMessage('Login failed. Check your server.')
    }
  }

  const handlePasswordReset = async (e) => {
    e.preventDefault()
    setMessage('')

    if (password !== confirmPassword) {
      setMessage('Passwords do not match')
      return
    }

    try {
      const response = await getUsers()
      const user = response.data.find(
        account => account.email?.toLowerCase() === email.trim().toLowerCase()
      )

      if (!user) {
        setMessage('No account found with that email')
        return
      }

      await updateUserPassword(user.id, password)
      setMessage('Password updated. You can now log in.')
      setPassword('')
      setConfirmPassword('')
      setIsResettingPassword(false)
    } catch {
      setMessage('Password reset failed. Check your server and try again.')
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>{isResettingPassword ? 'Reset Password' : 'Welcome Back'}</h1>
        <p>
          {isResettingPassword
            ? 'Demo reset: enter your registered email and choose a new password.'
            : 'Login to your Glow Theory account'}
        </p>

        <form onSubmit={isResettingPassword ? handlePasswordReset : handleSubmit}>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <label>{isResettingPassword ? 'New Password' : 'Password'}</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          {isResettingPassword && (
            <>
              <label>Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
              />
            </>
          )}

          <button type="submit">
            {isResettingPassword ? 'Reset Password' : 'Login'}
          </button>
        </form>

        {message && <p role="status">{message}</p>}

        <p>
          <button
            type="button"
            className="auth-text-button"
            onClick={() => {
              setIsResettingPassword(!isResettingPassword)
              setMessage('')
              setPassword('')
              setConfirmPassword('')
            }}
          >
            {isResettingPassword ? 'Back to Login' : 'Forgot password?'}
          </button>
        </p>

        {!isResettingPassword && (
          <p>
            Don&apos;t have an account? <Link to="/register">Register</Link>
          </p>
        )}
      </div>
    </div>
  )
}

export default Login
