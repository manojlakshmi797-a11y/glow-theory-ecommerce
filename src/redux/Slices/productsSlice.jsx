import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct
} from '../../services/productService'

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async () => {
    const response = await getProducts()
    return response.data
  }
)

export const addProduct = createAsyncThunk(
  'products/addProduct',
  async product => {
    const response = await createProduct(product)
    return response.data
  }
)

export const editProduct = createAsyncThunk(
  'products/editProduct',
  async ({ id, product }) => {
    const response = await updateProduct(id, product)
    return response.data
  }
)

export const removeProduct = createAsyncThunk(
  'products/removeProduct',
  async id => {
    await deleteProduct(id)
    return id
  }
)

const productsSlice = createSlice({
  name: 'products',

  initialState: {
    items: [],
    loading: false,
    error: null
  },

  reducers: {
    setProductStocks: (state, action) => {
      action.payload.forEach(updatedProduct => {
        const product = state.items.find(
          item => String(item.id) === String(updatedProduct.id)
        )
        if (product) {
          product.stock = updatedProduct.stock
        }
      })
    }
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false
        state.error = null
        state.items = action.payload
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch products'
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.items.unshift(action.payload)
        state.error = null
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to add product'
      })
      .addCase(editProduct.fulfilled, (state, action) => {
        const index = state.items.findIndex(
          product => String(product.id) === String(action.payload.id)
        )
        if (index !== -1) {
          state.items[index] = action.payload
        }
        state.error = null
      })
      .addCase(editProduct.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to update product'
      })
      .addCase(removeProduct.fulfilled, (state, action) => {
        state.items = state.items.filter(
          product => String(product.id) !== String(action.payload)
        )
        state.error = null
      })
      .addCase(removeProduct.rejected, (state, action) => {
        state.error = action.error.message || 'Failed to delete product'
      })
  }
})

export const { setProductStocks } = productsSlice.actions
export default productsSlice.reducer