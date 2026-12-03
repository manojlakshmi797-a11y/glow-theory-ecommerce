import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'

import { clearCart, removeFromCart } from '../redux/Slices/cartSlice'
import { addOrder } from '../redux/Slices/ordersSlice'
import { fetchProducts, setProductStocks } from '../redux/Slices/productsSlice'
import { createOrder } from '../services/orderService'
import { getProducts, updateProduct } from '../services/productService'
import productImages from '../data/productImages'
import { isOutOfStock } from '../utils/stock'
import { getUsers } from '../services/userService'

function getDateString(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getDefaultDeliveryDate() {
  const date = new Date()
  date.setDate(date.getDate() + 5)
  return getDateString(date)
}

function getPaymentMethodLabel(method) {
  const labels = {
    upi: 'UPI',
    card: 'Credit or debit card',
    cod: 'Cash on delivery'
  }
  return labels[method] || method
}

function Checkout() {
  const { id, cartItemId } = useParams()
  const dispatch = useDispatch()
  const { items = [], loading, error: productsError } = useSelector(
    state => state.products
  )
  const cartItems = useSelector(state => state.cart.items)
  const { user } = useSelector(state => state.auth)
  const [address, setAddress] = useState('')
  const [landmark, setLandmark] = useState('')
  const [pinCode, setPinCode] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [deliveryDate, setDeliveryDate] = useState(getDefaultDeliveryDate)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [placedOrder, setPlacedOrder] = useState(null)

  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])

  const product = items.find(item => String(item.id) === id)
  const cartItem = cartItems.find(item => String(item.id) === cartItemId)
  const getCurrentCartItem = item => {
    const currentProduct = items.find(
      productItem => String(productItem.id) === String(item.id)
    )
    return currentProduct ? { ...item, ...currentProduct, quantity: item.quantity } : item
  }
  const checkoutItems = id
    ? (product ? [{ ...product, quantity: 1 }] : [])
    : cartItemId
      ? (cartItem ? [getCurrentCartItem(cartItem)] : [])
      : cartItems.map(getCurrentCartItem)
  const orderTotal = checkoutItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )
  const hasOutOfStockItems = checkoutItems.some(item => isOutOfStock(item.stock))
  const handleSubmit = async event => {
    event.preventDefault()
    setFormError('')

    setSubmitting(true)

    try {
      const usersResponse = await getUsers()
      const users = usersResponse.data
      const currentUser = Array.isArray(users)
        ? users.find(item => String(item.id) === String(user?.id))
        : null

      if (!currentUser) {
        setFormError('Your account could not be found. Please log in again.')
        return
      }

      if (currentUser.blocked === true || currentUser.isBlocked === true) {
        setFormError('Your account is blocked and cannot place orders.')
        return
      }

      const productsResponse = await getProducts()
      const currentProducts = productsResponse.data
      if (!Array.isArray(currentProducts)) {
        throw new Error('Unable to verify current product stock.')
      }

      const inventoryChanges = checkoutItems.map(item => {
        const currentProduct = currentProducts.find(
          productItem => String(productItem.id) === String(item.id)
        )
        const stock = Number(currentProduct?.stock)
        const quantity = Number(item.quantity)

        if (
          !currentProduct ||
          !Number.isInteger(quantity) ||
          quantity <= 0 ||
          !Number.isFinite(stock) ||
          stock < quantity
        ) {
          return null
        }

        return {
          product: currentProduct,
          quantity,
          remainingStock: stock - quantity
        }
      })

      if (inventoryChanges.some(change => change === null)) {
        setFormError('One or more products do not have enough stock. Please update your cart.')
        return
      }

      const updatedProducts = []
      try {
        for (const change of inventoryChanges) {
          const response = await updateProduct(change.product.id, {
            ...change.product,
            stock: change.remainingStock
          })
          updatedProducts.push({
            original: change.product,
            updated: response.data
          })
        }

        const confirmedTotal = inventoryChanges.reduce(
          (total, { product: currentProduct, quantity }) =>
            total + Number(currentProduct.price) * quantity,
          0
        )
        const order = {
          userId: currentUser.id,
          customerName: currentUser.name || user?.name,
          items: inventoryChanges.map(({ product: currentProduct, quantity }) => ({
            ...currentProduct,
            quantity,
            image: productImages[String(currentProduct.id)] || currentProduct.image
          })),
          total: confirmedTotal,
          address: address.trim(),
          landmark: landmark.trim(),
          pinCode,
          city: city.trim(),
          state: state.trim(),
          paymentMethod,
          paymentStatus: paymentMethod === 'cod' ? 'Due on delivery' : 'Pending',
          deliveryDate,
          status: 'Placed',
          createdAt: new Date().toISOString()
        }

        const response = await createOrder(order)
        dispatch(setProductStocks(updatedProducts.map(({ updated }) => updated)))
        dispatch(addOrder(response.data))
        if (cartItemId && cartItem) {
          dispatch(removeFromCart(cartItem.id))
        } else if (!id) {
          dispatch(clearCart())
        }
        setPlacedOrder(response.data)
      } catch (requestError) {
        const rollbackFailures = []
        for (const { original } of updatedProducts.reverse()) {
          try {
            await updateProduct(original.id, original)
          } catch {
            rollbackFailures.push(original.name || original.id)
          }
        }

        if (rollbackFailures.length > 0) {
          throw new Error(
            `Order could not be completed, and stock could not be restored for: ${rollbackFailures.join(', ')}. Please contact an administrator.`,
            { cause: requestError }
          )
        }
        throw requestError
      }
    } catch (requestError) {
      setFormError(
        requestError.response?.data?.message ||
        requestError.message ||
        'Unable to place your order. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <main className="checkout-page"><h2>Loading product...</h2></main>
  }

  if (productsError) {
    return <main className="checkout-page"><h2>{productsError}</h2></main>
  }

  const missingCheckoutItems = id
    ? !product
    : cartItemId
      ? !cartItem
      : cartItems.length === 0

  if (!placedOrder && missingCheckoutItems) {
    const emptyMessage = id
      ? 'Product not found'
      : cartItemId
        ? 'Cart item not found'
        : 'Your cart is empty'

    return (
      <main className="checkout-page">
        <h2>{emptyMessage}</h2>
        <Link to={id ? '/products' : '/cart'}>
          {id ? 'Back to products' : 'Back to cart'}
        </Link>
      </main>
    )
  }

  if (placedOrder) {
    return (
      <main className="checkout-page">
        <section className="checkout-card" role="status">
          <h1>Order placed!</h1>
          <p>Your order is confirmed.</p>
          {placedOrder.items.map(item => (
            <p key={item.id}>
              {item.name} — Quantity: {item.quantity}
            </p>
          ))}
          <p>Total: ₹{placedOrder.total}</p>
          <p>Payment method: {getPaymentMethodLabel(placedOrder.paymentMethod)}</p>
          <p>Payment status: {placedOrder.paymentStatus}</p>
          <p>Estimated delivery: {placedOrder.deliveryDate}</p>
          <Link to="/products">Continue shopping</Link>
        </section>
      </main>
    )
  }

  return (
    <main className="checkout-page">
      <h1>Checkout</h1>
      <p className="checkout-intro">Complete your delivery and payment details.</p>
      <section className="checkout-card">
        <div className="checkout-section-heading">
          <span>01</span>
          <h2>Order summary</h2>
        </div>
        {checkoutItems.map(item => (
          <div className="checkout-product" key={item.id}>
            <img
              src={productImages[String(item.id)] || item.image}
              alt={item.name}
            />
            <div>
              <h2>{item.name}</h2>
              <p>Quantity: {item.quantity}</p>
              <p>Total: ₹{item.price * item.quantity}</p>
            </div>
          </div>
        ))}
        <p className="checkout-order-total">
          <span>Order total</span>
          <strong>₹{orderTotal}</strong>
        </p>

        <form className="checkout-form" onSubmit={handleSubmit}>
          <div className="checkout-section-heading">
            <span>02</span>
            <h2>Delivery details</h2>
          </div>
          <label htmlFor="delivery-address">Address</label>
          <textarea
            id="delivery-address"
            value={address}
            onChange={event => setAddress(event.target.value)}
            required
            rows={3}
          />

          <label htmlFor="delivery-landmark">Landmark</label>
          <input
            id="delivery-landmark"
            type="text"
            value={landmark}
            onChange={event => setLandmark(event.target.value)}
            required
          />

          <label htmlFor="delivery-city">City</label>
          <input
            id="delivery-city"
            type="text"
            autoComplete="address-level2"
            value={city}
            onChange={event => setCity(event.target.value)}
            required
          />

          <label htmlFor="delivery-state">State</label>
          <input
            id="delivery-state"
            type="text"
            autoComplete="address-level1"
            value={state}
            onChange={event => setState(event.target.value)}
            required
          />

          <label htmlFor="delivery-pin-code">PIN code</label>
          <input
            id="delivery-pin-code"
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            title="Enter a 6-digit PIN code"
            value={pinCode}
            onChange={event => setPinCode(event.target.value)}
            required
          />

          <fieldset className="payment-methods">
            <legend>03 &nbsp; Payment method</legend>
            <label className="payment-method-option">
              <input
                type="radio"
                name="payment-method"
                value="upi"
                checked={paymentMethod === 'upi'}
                onChange={event => setPaymentMethod(event.target.value)}
              />
              <span>
                <strong>UPI</strong>
                <small>Online payment · confirmation pending</small>
              </span>
            </label>
            <label className="payment-method-option">
              <input
                type="radio"
                name="payment-method"
                value="card"
                checked={paymentMethod === 'card'}
                onChange={event => setPaymentMethod(event.target.value)}
              />
              <span>
                <strong>Credit or debit card</strong>
                <small>Online payment · confirmation pending</small>
              </span>
            </label>
            <label className="payment-method-option">
              <input
                type="radio"
                name="payment-method"
                value="cod"
                checked={paymentMethod === 'cod'}
                onChange={event => setPaymentMethod(event.target.value)}
              />
              <span>
                <strong>Cash on delivery</strong>
                <small>Pay when your order arrives</small>
              </span>
            </label>
            {paymentMethod !== 'cod' && (
              <p className="payment-notice" role="note">
                Online payments are not processed yet. Your order will be saved
                with payment pending until a payment provider is connected.
              </p>
            )}
          </fieldset>

          <label htmlFor="delivery-date">Delivery date</label>
          <input
            id="delivery-date"
            type="date"
            min={getDateString(new Date())}
            value={deliveryDate}
            onChange={event => setDeliveryDate(event.target.value)}
            required
          />

          {hasOutOfStockItems && (
            <p role="alert">
              One or more products may be out of stock. Stock will be checked again when you place your order.
            </p>
          )}
          {formError && <p role="alert">{formError}</p>}

          <button
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Placing order...' : 'Place Order'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default Checkout
