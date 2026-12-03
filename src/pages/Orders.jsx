import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'

import { cancelOrder, getOrders } from '../services/orderService'
import productImages from '../data/productImages'

function Orders() {
  const { user } = useSelector(state => state.auth)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingOrderId, setCancellingOrderId] = useState(null)
  const [cancelError, setCancelError] = useState('')

  useEffect(() => {
    let isMounted = true

    const loadOrders = async () => {
      try {
        const response = await getOrders()

        if (!Array.isArray(response.data)) {
          throw new Error('The orders response was not a list.')
        }

        if (isMounted) {
          setOrders(response.data)
        }
      } catch (requestError) {
        if (isMounted) {
          setError(
            requestError.response?.data?.message ||
            requestError.message ||
            'Unable to load your orders.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadOrders()

    return () => {
      isMounted = false
    }
  }, [])

  const handleCancelOrder = async order => {
    if (cancellingOrderId !== null) {
      return
    }

    setCancelError('')
    setCancellingOrderId(order.id)

    try {
      const response = await cancelOrder(order.id)
      setOrders(currentOrders =>
        currentOrders.map(currentOrder =>
          currentOrder.id === order.id ? response.data : currentOrder
        )
      )
    } catch (requestError) {
      setCancelError(
        requestError.response?.data?.message ||
        requestError.message ||
        'Unable to cancel this order. Please try again.'
      )
    } finally {
      setCancellingOrderId(null)
    }
  }

  const userOrders = orders
    .filter(order => String(order.userId) === String(user?.id))
    .sort((first, second) =>
      new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()
    )

  if (loading) {
    return <main className="orders-page"><h1>Loading your orders...</h1></main>
  }

  if (error) {
    return (
      <main className="orders-page">
        <h1>My Orders</h1>
        <p className="orders-error" role="alert">{error}</p>
      </main>
    )
  }

  return (
    <main className="orders-page">
      <h1>My Orders</h1>

      {userOrders.length === 0 ? (
        <section className="orders-empty">
          <h2>You have no orders yet</h2>
          <Link to="/products">Browse products</Link>
        </section>
      ) : (
        <div className="orders-list">
          {cancelError && <p className="orders-error" role="alert">{cancelError}</p>}
          {userOrders.map(order => (
            <article className="order-card" key={order.id}>
              <div className="order-card-header">
                <h2>Order #{order.id}</h2>
                <span>{order.status || 'Placed'}</span>
              </div>

              <p>
                Placed: {order.createdAt
                  ? new Date(order.createdAt).toLocaleString()
                  : 'Date unavailable'}
              </p>

              <div className="order-products">
                {(order.items || []).map((item, index) => (
                  <div
                    className="order-product"
                    key={`${order.id}-${item.id}-${index}`}
                  >
                    <img
                      src={productImages[String(item.id)] || item.image}
                      alt={item.name}
                    />
                    <div>
                      <h3>{item.name}</h3>
                      <p>Quantity: {item.quantity}</p>
                      <p>₹{item.price} each</p>
                    </div>
                  </div>
                ))}
              </div>

              <p className="order-total">Total: ₹{order.total}</p>
              {order.paymentMethod && (
                <p>Payment: {order.paymentMethod === 'upi'
                  ? 'UPI'
                  : order.paymentMethod === 'card'
                    ? 'Credit or debit card'
                    : 'Cash on delivery'}
                  {order.paymentStatus ? ` · ${order.paymentStatus}` : ''}
                </p>
              )}
              {order.deliveryDate && (
                <p>Estimated delivery: {order.deliveryDate}</p>
              )}
              {(order.status || 'Placed') === 'Placed' && (
                <button
                  className="cancel-order-button"
                  type="button"
                  onClick={() => handleCancelOrder(order)}
                  disabled={cancellingOrderId !== null}
                >
                  {cancellingOrderId === order.id
                    ? 'Cancelling...'
                    : 'Cancel order'}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default Orders
