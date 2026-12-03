
import { createSlice } from '@reduxjs/toolkit'
import { logout } from './authSlice'

const wishlistSlice = createSlice({
  name: 'wishlist',

  initialState: {
    items: []
  },

  reducers: {
    addToWishlist: (state, action) => {
      const existingItem = state.items.find(
        item => item.id === action.payload.id
      )

      if (!existingItem) {
        state.items.push(action.payload)
      }
    },

    removeFromWishlist: (state, action) => {
      state.items = state.items.filter(
        item => item.id !== action.payload
      )
    }
  },
  extraReducers: (builder) => {
    builder.addCase(logout, (state) => {
      state.items = []
    })
  }
})

export const {
  addToWishlist,
  removeFromWishlist
} = wishlistSlice.actions

export default wishlistSlice.reducer
