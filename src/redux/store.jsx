
import { configureStore } from '@reduxjs/toolkit'

import productsReducer from './Slices/productsSlice'
import authReducer from './Slices/authSlice'
import cartReducer, { addToCart } from './Slices/cartSlice'
import wishlistReducer, { addToWishlist } from './Slices/wishlistSlice'
import orderReducer from './Slices/ordersSlice'
import notificationReducer, { showNotification } from './Slices/notificationSlice'
import adminReducer from './Slices/adminSlice'

const blockedUserProductMiddleware = storeApi => next => action => {
  const { user } = storeApi.getState().auth
  const isBlocked = user?.blocked === true || user?.isBlocked === true

  if (isBlocked && action.type === addToCart.type) {
    storeApi.dispatch(showNotification(
      'Your account is blocked. You cannot add products to your cart.'
    ))
    return action
  }

  if (isBlocked && action.type === addToWishlist.type) {
    storeApi.dispatch(showNotification(
      'Your account is blocked. You cannot add products to your wishlist.'
    ))
    return action
  }

  return next(action)
}

// Load saved items when the website starts
const savedCart = JSON.parse(
  localStorage.getItem('cartItems') || '[]'
).map(item => ({
  ...item,
  quantity: Number.isInteger(item.quantity) && item.quantity > 0
    ? item.quantity
    : 1
}))

const savedWishlist = JSON.parse(
  localStorage.getItem('wishlistItems') || '[]'
)

export const store = configureStore({
  reducer: {
    products: productsReducer,
    auth: authReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    orders: orderReducer,
    notifications: notificationReducer,

    // New admin reducer
    admin: adminReducer
  },

  preloadedState: {
    cart: { items: savedCart },
    wishlist: { items: savedWishlist }
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware().concat(blockedUserProductMiddleware)
})
// Save cart and wishlist whenever they change
store.subscribe(() => {
  const state = store.getState()

  localStorage.setItem(
    'cartItems',
    JSON.stringify(state.cart.items)
  )

  localStorage.setItem(
    'wishlistItems',
    JSON.stringify(state.wishlist.items)
  )
})
