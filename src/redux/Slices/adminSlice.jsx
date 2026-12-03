
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getUsers, updateUser } from '../../services/userService'

const savedAdmin = JSON.parse(
  sessionStorage.getItem('admin') || 'null'
)

const withoutPassword = user => Object.fromEntries(
  Object.entries(user).filter(([key]) => key !== 'password')
)

const initialState = {
  admin: savedAdmin?.role === 'admin' ? savedAdmin : null,
  users: [],
  usersLoading: false,
  usersError: null
}

export const fetchAdminUsers = createAsyncThunk(
  'admin/fetchUsers',
  async () => {
    const response = await getUsers()
    if (!Array.isArray(response.data)) {
      throw new Error('The users response was not a list.')
    }

    return response.data.map(withoutPassword)
  }
)

export const setUserBlocked = createAsyncThunk(
  'admin/setUserBlocked',
  async ({ id, blocked }) => {
    const response = await updateUser(id, { blocked })
    return withoutPassword(response.data)
  }
)

const adminSlice = createSlice({
  name: 'admin',
  initialState,

  reducers: {
    adminLogin: (state, action) => {
      state.admin = action.payload

      sessionStorage.setItem(
        'admin',
        JSON.stringify(action.payload)
      )
    },

    adminLogout: (state) => {
      state.admin = null
      sessionStorage.removeItem('admin')
    }
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminUsers.pending, (state) => {
        state.usersLoading = true
        state.usersError = null
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.usersLoading = false
        state.users = action.payload
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.usersLoading = false
        state.usersError = action.error.message || 'Failed to fetch users'
      })
      .addCase(setUserBlocked.fulfilled, (state, action) => {
        const index = state.users.findIndex(
          user => String(user.id) === String(action.payload.id)
        )
        if (index !== -1) {
          state.users[index] = action.payload
        }
      })
  }
})

export const { adminLogin, adminLogout } =
  adminSlice.actions

export default adminSlice.reducer
