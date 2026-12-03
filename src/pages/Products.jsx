
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import { fetchProducts } from '../redux/Slices/productsSlice'
import { addToCart } from '../redux/Slices/cartSlice'
import { addToWishlist } from '../redux/Slices/wishlistSlice'
import productImages from '../data/productImages'
import Icon from '../components/Icon'
import { isOutOfStock } from '../utils/stock'

function Products() {

  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [searchParams, setSearchParams] = useSearchParams()
  const urlSearch = searchParams.get('search') ?? ''
  const [searchDraft, setSearchDraft] = useState({
    source: urlSearch,
    value: urlSearch
  })
  const searchInput = searchDraft.source === urlSearch
    ? searchDraft.value
    : urlSearch
  const selectedCategory = searchParams.get('category')
  const search = urlSearch

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearchParams(currentParams => {
        const nextSearchParams = new URLSearchParams(currentParams)

        if (searchInput.trim()) {
          nextSearchParams.set('search', searchInput)
        } else {
          nextSearchParams.delete('search')
        }

        return nextSearchParams
      }, { replace: true })
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchInput, setSearchParams])

  const { items = [], loading, error } = useSelector(
    state => state.products
  )

  // Fetch products from JSON Server
  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])

  // Search and category filtering
  const filteredItems = items.filter(product => {

    const matchesSearch =
      product.name?.toLowerCase().includes(search.trim().toLowerCase())

    const matchesCategory = selectedCategory
      ? product.category?.toLowerCase() === selectedCategory.toLowerCase()
      : true

    return matchesSearch && matchesCategory

  })

  // Loading
  if (loading) {
    return <h2>Loading products...</h2>
  }

  // Error
  if (error) {
    return <h2>{error}</h2>
  }

  return (

    <div className="products">

      <h1>
        {selectedCategory
          ? `${selectedCategory} Products`
          : 'Our Products'}
      </h1>

      <p>Discover your natural glow</p>

      {/* Search Bar */}
      <div className="search-box">

        <input
          type="text"
          placeholder="Search your favourite products..."
          value={searchInput}
          onChange={(e) => setSearchDraft({
            source: urlSearch,
            value: e.target.value
          })}
        />

        {searchInput && (
          <button
            type="button"
            onClick={() => setSearchDraft({ source: urlSearch, value: '' })}
          >
            Clear
          </button>
        )}

      </div>

      {/* Product Count */}
      <p className="product-count">
        {filteredItems.length} products found
      </p>

      {/* Product List */}
      {filteredItems.length === 0 ? (

        <div className="no-products">
          <h2>No products found!</h2>
          <p>Try searching for another product.</p>
        </div>

      ) : (

        <div className="product-list">

          {filteredItems.map(product => {
            const productWithImage = {
              ...product,
              image: productImages[String(product.id)] || product.image
            }

            return (

              <div className="product-card" key={product.id}>
                <Link
                  to={`/products/${product.id}`}
                  className="product-card-link"
                >
                <img
                  src={productWithImage.image}
                  alt={product.name}
                  className="product-image"
                />

                <h3>{product.name}</h3>

                <p>{product.description}</p>

                <h4>₹{product.price}</h4>

                <p>Category: {product.category}</p>

                <p>Stock: {product.stock}</p>
                <span className="view-product-details">View product details</span>
                </Link>

                {/* Add to Cart */}
                <button
                  type="button"
                  onClick={() => dispatch(addToCart(productWithImage))}
                  disabled={isOutOfStock(product.stock)}
                >
                  {isOutOfStock(product.stock) ? 'Out of Stock' : (
                    <>
                      <Icon name="cart" />
                      Add to Cart
                    </>
                  )}
                </button>

                {/* Add to Wishlist */}
                <button
                  type="button"
                  onClick={() => dispatch(addToWishlist(productWithImage))}
                >
                  <Icon name="heart" />
                  Add to Wishlist
                </button>

                <button
                  type="button"
                  onClick={() => navigate(`/checkout/${product.id}`)}
                  disabled={isOutOfStock(product.stock)}
                  title={isOutOfStock(product.stock) ? 'This product is out of stock' : undefined}
                >
                  Buy Now
                </button>

              </div>

            )
          })}

        </div>
      )}

    </div>
    

  )
}

export default Products
