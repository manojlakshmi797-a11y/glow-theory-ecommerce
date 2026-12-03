import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { addToCart } from '../redux/Slices/cartSlice'
import { addToWishlist } from '../redux/Slices/wishlistSlice'
import { fetchProducts } from '../redux/Slices/productsSlice'
import productImages from '../data/productImages'
import productDetails from '../data/productDetails'
import Icon from '../components/Icon'
import { isOutOfStock } from '../utils/stock'

function ProductDetails() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items = [], loading, error } = useSelector(state => state.products)

  useEffect(() => {
    if (items.length === 0) {
      dispatch(fetchProducts())
    }
  }, [dispatch, items.length])

  const product = items.find(item => String(item.id) === id)

  if (loading) {
    return <main className="product-details-page"><h2>Loading product...</h2></main>
  }

  if (error) {
    return <main className="product-details-page"><h2>{error}</h2></main>
  }

  if (!product) {
    return (
      <main className="product-details-page">
        <h2>Product not found</h2>
        <Link to="/products">Back to products</Link>
      </main>
    )
  }

  const productWithImage = {
    ...product,
    image: productImages[String(product.id)] || product.image
  }
  const details = productDetails[String(product.id)]

  return (
    <main className="product-details-page">
      <Link to="/products" className="back-to-products">← Back to products</Link>

      <section className="product-details">
        <img src={productWithImage.image} alt={product.name} />

        <div className="product-details-info">
          <p className="product-details-category">{product.category}</p>
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <h2>₹{product.price}</h2>
          <p>Stock: {product.stock}</p>

          {details && (
            <section className="product-extra-details" aria-label="Product information">
              <h2>About this product</h2>
              <p>{details.overview}</p>
              <h3>Highlights</h3>
              <ul>
                {details.highlights.map(highlight => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
              <h3>Suggested use</h3>
              <p>{details.suggestedUse}</p>
            </section>
          )}

          <div className="product-details-actions">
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
        </div>
      </section>
    </main>
  )
}

export default ProductDetails
