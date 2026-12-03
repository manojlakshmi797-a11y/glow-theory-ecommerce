
import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { removeFromWishlist } from '../redux/Slices/wishlistSlice'
import { addToCart } from '../redux/Slices/cartSlice'
import productImages from '../data/productImages'
import Icon from '../components/Icon'
import { isOutOfStock } from '../utils/stock'

function Wishlist() {

  const dispatch = useDispatch()

  const wishlistItems = useSelector(
    state => state.wishlist.items
  )

  const handleMoveToCart = (product) => {
    dispatch(addToCart(product))
    if (!isOutOfStock(product.stock)) {
      dispatch(removeFromWishlist(product.id))
    }
  }

  return (
    <div className="wishlist">
      <h1>My Wishlist</h1>

      {wishlistItems.length === 0 ? (
        <h2>Your wishlist is empty</h2>
      ) : (
        <div className="product-list">

          {wishlistItems.map(product => (
            <div className="product-card" key={product.id}>

              {(product.image || productImages[String(product.id)]) && (
                <Link
                  to={`/products/${product.id}`}
                  aria-label={`View ${product.name} details`}
                >
                  <img
                    src={productImages[String(product.id)] || product.image}
                    alt={product.name}
                    className="product-image"
                  />
                </Link>
              )}

              <Link to={`/products/${product.id}`} className="wishlist-product-link">
                <h3>{product.name}</h3>
              </Link>

              <p>{product.description}</p>

              <h4>₹{product.price}</h4>

              <button
                onClick={() => handleMoveToCart(product)}
              >
                <Icon name="cart" />
                Move to Cart
              </button>

              <button
                onClick={() =>
                  dispatch(removeFromWishlist(product.id))
                }
              >
                Remove
              </button>

            </div>
          ))}

        </div>
      )}
    </div>
  )
}

export default Wishlist
