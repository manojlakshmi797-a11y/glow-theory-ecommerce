
import { useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router-dom'

const ProtectedAdminRoute = () => {
  const admin = useSelector(
    (state) => state.admin.admin
  )

  return admin?.role === 'admin'
    ? <Outlet />
    : <Navigate to="/admin/login" replace />
}

export default ProtectedAdminRoute
