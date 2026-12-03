import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  addProduct,
  editProduct,
  fetchProducts,
  removeProduct
} from '../redux/Slices/productsSlice'
import productImages from '../data/productImages'

const PAGE_SIZE = 6
const emptyProduct = {
  name: '',
  category: '',
  price: '',
  stock: '',
  description: '',
  image: ''
}

const getStockStatus = stock => {
  const quantity = Number(stock)

  if (!Number.isFinite(quantity) || quantity <= 0) {
    return { label: 'Out of stock', className: 'out' }
  }

  if (quantity <= 10) {
    return { label: 'Low stock', className: 'low' }
  }

  return { label: 'In stock', className: 'in' }
}

function AdminProductImage({ product, productName }) {
  const fallbackImage = productImages[String(product.id)]
  const [imageSource, setImageSource] = useState(product.image || fallbackImage)
  const [hasFailed, setHasFailed] = useState(false)

  const handleImageError = () => {
    if (fallbackImage && imageSource !== fallbackImage) {
      setImageSource(fallbackImage)
    } else {
      setHasFailed(true)
    }
  }

  if (!imageSource || hasFailed) {
    return <span className="admin-product-placeholder">{productName.charAt(0)}</span>
  }

  return <img src={imageSource} alt="" onError={handleImageError} />
}

function AdminProducts() {
  const dispatch = useDispatch()
  const { items, loading, error } = useSelector(state => state.products)
  const [page, setPage] = useState(1)
  const [stockFilter, setStockFilter] = useState('all')
  const [formProduct, setFormProduct] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])

  const filteredItems = items.filter(product => {
    const status = getStockStatus(product.stock).className
    return stockFilter === 'all' || status === stockFilter
  })

  const pageCount = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const visibleProducts = filteredItems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  const handleStockFilterChange = event => {
    setStockFilter(event.target.value)
    setPage(1)
  }

  const openForm = product => {
    setActionError('')
    setFormProduct(product
      ? {
          ...emptyProduct,
          ...product,
          price: product.price ?? '',
          stock: product.stock ?? ''
        }
      : { ...emptyProduct })
  }

  const handleSubmit = async event => {
    event.preventDefault()
    setSaving(true)
    setActionError('')
    const product = {
      name: formProduct.name.trim(),
      category: formProduct.category.trim(),
      price: Number(formProduct.price),
      stock: Number(formProduct.stock),
      description: formProduct.description.trim(),
      image: formProduct.image.trim()
    }

    try {
      if (formProduct.id !== undefined) {
        await dispatch(editProduct({ id: formProduct.id, product })).unwrap()
      } else {
        await dispatch(addProduct(product)).unwrap()
      }
      setFormProduct(null)
      setPage(1)
    } catch (requestError) {
      setActionError(requestError.message || 'Unable to save this product.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async product => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return
    }

    setDeletingId(product.id)
    setActionError('')
    try {
      await dispatch(removeProduct(product.id)).unwrap()
    } catch (requestError) {
      setActionError(requestError.message || 'Unable to delete this product.')
    } finally {
      setDeletingId(null)
    }
  }
  
  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">CATALOG</span>
          <h1>Products</h1>
          <p>Manage your store catalog and inventory.</p>
        </div>
        <button className="admin-primary-button" type="button" onClick={() => openForm()}>
          + Add product
        </button>
      </div>

      {actionError && <p className="admin-error" role="alert">{actionError}</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}

      <div className="admin-table-card">
        <div className="admin-product-toolbar">
          <span>{filteredItems.length} {filteredItems.length === 1 ? 'product' : 'products'}</span>
          <label>
            Stock status
            <select
              className="admin-status-select"
              value={stockFilter}
              onChange={handleStockFilterChange}
            >
              <option value="all">All stock</option>
              <option value="in">In stock</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </select>
          </label>
        </div>
        {loading ? (
          <p className="admin-state-message">Loading products...</p>
        ) : filteredItems.length === 0 ? (
          <div className="admin-empty-state">
            <h2>{items.length === 0 ? 'No products yet' : 'No products found'}</h2>
            <p>
              {items.length === 0
                ? 'Add your first product to populate the store catalog.'
                : 'Try another stock status filter.'}
            </p>
            <button className="admin-primary-button" type="button" onClick={() => openForm()}>
              {items.length === 0 ? 'Add a product' : 'Add product'}
            </button>
          </div>
        ) : (
          <>
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    
              
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleProducts.map(product => {
                    const productName = product.name?.trim() ||
                      product.productName?.trim() ||
                      product.title?.trim() ||
                      `Product ${product.id}`

                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="admin-product-cell">
                            <AdminProductImage
                              key={`${product.id}-${product.image || ''}`}
                              product={product}
                              productName={productName}
                            />
                            <span className="admin-product-name">{productName}</span>
                          </div>
                        </td>
                        <td>{product.category || '—'}</td>
                        <td>{product.price === undefined ? '—' : `₹${product.price}`}</td>
                        <td>
                          {product.stock === '' || product.stock === undefined || product.stock === null
                            ? '—'
                            : (
                              <span className={`admin-stock-status ${getStockStatus(product.stock).className}`}>
                                {getStockStatus(product.stock).label}
                                <small>{product.stock} units</small>
                              </span>
                            )}
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              className="admin-secondary-button"
                              type="button"
                              onClick={() => openForm(product)}
                            >
                              Edit
                            </button>
                            <button
                              className="admin-danger-button"
                              type="button"
                              onClick={() => handleDelete(product)}
                              disabled={deletingId === product.id}
                            >
                              {deletingId === product.id ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="admin-pagination">
              <span>
                Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredItems.length)} of {filteredItems.length}
              </span>
              <div>
                <button
                  className="admin-secondary-button"
                  type="button"
                  onClick={() => setPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <span>Page {currentPage} of {pageCount}</span>
                <button
                  className="admin-secondary-button"
                  type="button"
                  onClick={() => setPage(currentPage + 1)}
                  disabled={currentPage === pageCount}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {formProduct && (
        <div className="admin-modal-backdrop">
          <form
            className="admin-form-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-form-title"
            onSubmit={handleSubmit}
          >
            <div className="admin-modal-heading">
              <div>
                <span className="admin-eyebrow">CATALOG</span>
                <h2 id="product-form-title">
                  {formProduct.id !== undefined ? 'Edit product' : 'Add product'}
                </h2>
              </div>
              <button
                className="admin-icon-button"
                type="button"
                aria-label="Close form"
                onClick={() => setFormProduct(null)}
              >
                ×
              </button>
            </div>
            <div className="admin-form-grid">
              <label>
                Name
                <input
                  value={formProduct.name}
                  onChange={event => setFormProduct({ ...formProduct, name: event.target.value })}
                  required
                />
              </label>
              <label>
                Category
                <input
                  value={formProduct.category}
                  onChange={event => setFormProduct({ ...formProduct, category: event.target.value })}
                  required
                />
              </label>
              <label>
                Price (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formProduct.price}
                  onChange={event => setFormProduct({ ...formProduct, price: event.target.value })}
                  required
                />
              </label>
              <label>
                Stock
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={formProduct.stock}
                  onChange={event => setFormProduct({ ...formProduct, stock: event.target.value })}
                  required
                />
              </label>
              <label className="admin-form-full">
                Image URL
                <input
                  type="text"
                  value={formProduct.image}
                  onChange={event => setFormProduct({ ...formProduct, image: event.target.value })}
                  placeholder="https://..."
                />
              </label>
              <label className="admin-form-full">
                Description
                <textarea
                  rows="3"
                  value={formProduct.description}
                  onChange={event => setFormProduct({ ...formProduct, description: event.target.value })}
                />
              </label>
            </div>
            <div className="admin-form-actions">
              <button
                className="admin-secondary-button"
                type="button"
                onClick={() => setFormProduct(null)}
                disabled={saving}
              >
                Cancel
              </button>
              <button className="admin-primary-button" type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}

export default AdminProducts
