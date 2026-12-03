import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchOrders, updateOrder } from '../redux/Slices/ordersSlice'

const orderStatuses = ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']

function AdminOrders() {
  const dispatch = useDispatch()
  const { items: orders, loading, error } = useSelector(state => state.orders)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    dispatch(fetchOrders())
  }, [dispatch])

  const handleStatusChange = async (order, status) => {
    setUpdatingId(order.id)
    setActionError('')
    try {
      const updatedOrder = await dispatch(updateOrder({
        id: order.id,
        status
      })).unwrap()
      if (selectedOrder?.id === updatedOrder.id) {
        setSelectedOrder(updatedOrder)
      }
    } catch (requestError) {
      setActionError(requestError.message || 'Unable to update this order.')
    } finally {
      setUpdatingId(null)
    }
  }

  const sortedOrders = [...orders].sort((first, second) =>
    new Date(second.createdAt || 0).getTime() - new Date(first.createdAt || 0).getTime()
  )

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">FULFILLMENT</span>
          <h1>Orders</h1>
          <p>Review order details and update fulfillment status.</p>
        </div>
        <span className="admin-count-badge">{orders.length} orders</span>
      </div>

      {actionError && <p className="admin-error" role="alert">{actionError}</p>}
      {error && <p className="admin-error" role="alert">{error}</p>}

      <div className="admin-table-card">
        {loading ? (
          <p className="admin-state-message">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="admin-empty-state">
            <h2>No orders yet</h2>
            <p>Customer orders will appear here.</p>
          </div>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {sortedOrders.map(order => (
                  <tr key={order.id}>
                    <td className="admin-order-id">#{order.id}</td>
                    <td>{order.customerName || 'Customer'}</td>
                    <td>{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}</td>
                    <td>{order.items?.length || 0}</td>
                    <td>₹{Number(order.total || 0).toLocaleString('en-IN')}</td>
                    <td>
                      <select
                        className="admin-status-select"
                        aria-label={`Status for order ${order.id}`}
                        value={order.status || 'Placed'}
                        onChange={event => handleStatusChange(order, event.target.value)}
                        disabled={updatingId === order.id || order.status === 'Cancelled'}
                      >
                        {orderStatuses.map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        className="admin-secondary-button"
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="admin-modal-backdrop">
          <section
            className="admin-order-detail"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-detail-title"
          >
            <div className="admin-modal-heading">
              <div>
                <span className="admin-eyebrow">ORDER DETAILS</span>
                <h2 id="order-detail-title">Order #{selectedOrder.id}</h2>
              </div>
              <button
                className="admin-icon-button"
                type="button"
                aria-label="Close order details"
                onClick={() => setSelectedOrder(null)}
              >
                ×
              </button>
            </div>
            <dl className="admin-order-meta">
              <div><dt>Customer</dt><dd>{selectedOrder.customerName || 'Customer'}</dd></div>
              <div><dt>Order date</dt><dd>{selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : 'Unavailable'}</dd></div>
              <div><dt>Status</dt><dd>{selectedOrder.status || 'Placed'}</dd></div>
              <div><dt>Payment</dt><dd>{selectedOrder.paymentMethod || 'Not specified'}</dd></div>
            </dl>
            <h3>Items</h3>
            {!selectedOrder.items?.length ? (
              <p className="admin-muted">No items were recorded for this order.</p>
            ) : (
              <div className="admin-order-items">
                {selectedOrder.items.map((item, index) => (
                  <div className="admin-order-item" key={`${item.id}-${index}`}>
                    <span>{item.name || `Product ${item.id}`} × {item.quantity || 1}</span>
                    <strong>₹{(Number(item.price) || 0) * (Number(item.quantity) || 1)}</strong>
                  </div>
                ))}
              </div>
            )}
            <div className="admin-order-total">
              <span>Total</span>
              <strong>₹{Number(selectedOrder.total || 0).toLocaleString('en-IN')}</strong>
            </div>
          </section>
        </div>
      )}
    </section>
  )
}

export default AdminOrders
