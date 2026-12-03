import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getOrders, updateOrderStatus } from '../../services/orderService'

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async () => {
    const response = await getOrders()
    if (!Array.isArray(response.data)) {
      throw new Error('The orders response was not a list.')
    }
    return response.data
  }
)

export const updateOrder = createAsyncThunk(
  'orders/updateOrder',
  async ({ id, status }, { getState }) => {
    const order = getState().orders.items.find(
      item => String(item.id) === String(id)
    )
    if (order?.status === 'Cancelled') {
      throw new Error('Cancelled orders cannot be changed.')
    }

    const response = await updateOrderStatus(id, status)
    return response.data
  }
)

const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    items: [],
    loading: false,
    error: null
  },
  reducers: {
    setOrders: (state, action) => {
      state.items = action.payload
    },
    addOrder: (state, action) => {
      state.items.push(action.payload)
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch orders'
      })
      .addCase(updateOrder.fulfilled, (state, action) => {
        const index = state.items.findIndex(
          order => String(order.id) === String(action.payload.id)
        )
        if (index !== -1) {
          state.items[index] = action.payload
        }
      })
  }
})

export const { setOrders, addOrder } = ordersSlice.actions
export default ordersSlice.reducer