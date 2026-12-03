
import { useDispatch, useSelector } from 'react-redux'
import {
  removeFromCart,
  updateQuantity
} from '../redux/Slices/cartSlice'
import { Link } from 'react-router-dom'
import productImages from '../data/productImages'

function Cart() {
  const dispatch = useDispatch()
  const items = useSelector(state => state.cart.items)

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  if (items.length === 0) {
    return <div className="cart"><h2>Your cart is empty</h2></div>
  }

  return (
    <div className="cart">
      <h1>My Cart</h1>

      {items.map(item => (
        <div className="cart-item" key={item.id}>

          <Link to={`/products/${item.id}`} aria-label={`View ${item.name} details`}>
            <img
              src={productImages[String(item.id)] || item.image}
              alt={item.name}
              className="cart-image"
            />
          </Link>

          <div className="cart-details">
            <Link to={`/products/${item.id}`} className="cart-product-link">
              <h3>{item.name}</h3>
            </Link>

            <p>Price: ₹{item.price}</p>

            <div className="quantity-controls">
              <button
                onClick={() =>
                  dispatch(updateQuantity({
                    id: item.id,
                    quantity: item.quantity - 1
                  }))
                }
                disabled={item.quantity === 1}
              >
                -
              </button>

              <span>{item.quantity}</span>

              <button
                onClick={() =>
                  dispatch(updateQuantity({
                    id: item.id,
                    quantity: item.quantity + 1
                  }))
                }
                  disabled={item.quantity>=item.stock}
               > 
            
                +
              </button>
            </div>

            <p>
              Subtotal: ₹{item.price * item.quantity}
            </p>

            <div className="cart-item-actions">
              <button
                className="remove-btn"
                onClick={() => dispatch(removeFromCart(item.id))}
              >
                Remove
              </button>

              <Link
                to={`/checkout/cart/${item.id}`}
                className="checkout-link"
              >
                Checkout this item
              </Link>
            </div>
          </div>

        </div>
      ))}

      <h2>Total: ₹{total}</h2>
      <div className="cart-checkout">
        <Link to="/checkout" className="checkout-link">
          Proceed to Checkout
        </Link>
      </div>
    </div>
  )
}

export default Cart
