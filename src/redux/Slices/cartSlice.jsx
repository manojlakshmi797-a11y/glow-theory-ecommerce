import { createSlice } from '@reduxjs/toolkit'
import { logout } from './authSlice'
import { isOutOfStock } from '../../utils/stock'

const cartSlice = createSlice({
  name: 'cart',
initialState: {
  items: JSON.parse(localStorage.getItem('cartItems') || '[]')

  },
  reducers: {
    addToCart: (state, action) => {
      if (isOutOfStock(action.payload.stock)) {
        return
      }

      const existingItem = state.items.find(
        item => item.id === action.payload.id
      )

      if (existingItem) {
        existingItem.quantity = Number.isInteger(existingItem.quantity) &&
          existingItem.quantity > 0
          ? existingItem.quantity + 1
          : 2
      } else {
        state.items.push({
          ...action.payload,
          quantity: 1
        })
      }
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        item => item.id !== action.payload
      )
    },

    updateQuantity: (state, action) => {

      const item = state.items.find(
        item => item.id === action.payload.id
      )

      if (item && action.payload.quantity > 0) {
        item.quantity = action.payload.quantity
      }
    },

    clearCart: (state) => {
      state.items = []
    }
  },
  extraReducers: (builder) => {
    builder.addCase(logout, (state) => {
      state.items = []
    })
  }
})

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart
} = cartSlice.actions

export default cartSlice.reducer