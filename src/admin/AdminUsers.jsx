import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchAdminUsers, setUserBlocked } from '../redux/Slices/adminSlice'

function AdminUsers() {
  const dispatch = useDispatch()
  const { users, usersLoading, usersError } = useSelector(state => state.admin)
  const [updatingId, setUpdatingId] = useState(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    dispatch(fetchAdminUsers())
  }, [dispatch])

  const handleToggleBlock = async user => {
    setUpdatingId(user.id)
    setActionError('')
    try {
      await dispatch(setUserBlocked({
        id: user.id,
        blocked: !user.blocked
      })).unwrap()
    } catch (requestError) {
      setActionError(requestError.message || 'Unable to update this account.')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">CUSTOMERS</span>
          <h1>Users</h1>
          <p>View customer accounts and manage access.</p>
        </div>
        <span className="admin-count-badge">{users.length} users</span>
      </div>

      {actionError && <p className="admin-error" role="alert">{actionError}</p>}
      {usersError && <p className="admin-error" role="alert">{usersError}</p>}

      <div className="admin-table-card">
        {usersLoading ? (
          <p className="admin-state-message">Loading users...</p>
        ) : users.length === 0 ? (
          <div className="admin-empty-state">
            <h2>No users found</h2>
            <p>Registered accounts will appear here.</p>
          </div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Access</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>
                      <div className="admin-user-cell">
                        <span className="admin-avatar">{user.name?.charAt(0)?.toUpperCase() || '?'}</span>
                        <span>{user.name || 'Unnamed user'}</span>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>{user.role || 'Customer'}</td>
                    <td>
                      <span className={`admin-status ${user.blocked ? 'blocked' : 'active'}`}>
                        {user.blocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td>
                      <button
                        className={user.blocked ? 'admin-secondary-button' : 'admin-danger-button'}
                        type="button"
                        onClick={() => handleToggleBlock(user)}
                        disabled={updatingId === user.id || user.role === 'admin'}
                        title={user.role === 'admin' ? 'Administrator accounts cannot be blocked here' : undefined}
                      >
                        {updatingId === user.id
                          ? 'Updating...'
                          : user.blocked ? 'Unblock' : 'Block'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

export default AdminUsers
