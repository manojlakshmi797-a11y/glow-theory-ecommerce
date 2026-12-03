import { createSlice } from '@reduxjs/toolkit'
import { addToCart } from './cartSlice'
import { addToWishlist } from './wishlistSlice'
import { isOutOfStock } from '../../utils/stock'

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    message: '',
    id: 0
  },
  reducers: {
    showNotification: (state, action) => {
      state.id += 1
      state.message = action.payload
    },
    clearNotification: (state, action) => {
      if (state.id === action.payload) {
        state.message = ''
      }
    }
  },
  extraReducers: builder => {
    builder.addCase(addToCart, (state, action) => {
      state.id += 1
      state.message = isOutOfStock(action.payload.stock)
        ? `${action.payload.name} is out of stock`
        : `${action.payload.name} added to the cart`
    })
    builder.addCase(addToWishlist, (state, action) => {
      state.id += 1
      state.message = `${action.payload.name} added to your wishlist`
    })
  }
})

export const { showNotification, clearNotification } = notificationSlice.actions

export default notificationSlice.reducer
