import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchOrders } from '../redux/Slices/ordersSlice'
import { fetchProducts } from '../redux/Slices/productsSlice'
import { fetchAdminUsers } from '../redux/Slices/adminSlice'

const getDayKey = date => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function AdminOverview() {
  const dispatch = useDispatch()
  const { items: orders } = useSelector(state => state.orders)
  const { items: products } = useSelector(state => state.products)
  const { users } = useSelector(state => state.admin)

  useEffect(() => {
    dispatch(fetchOrders())
    dispatch(fetchProducts())
    dispatch(fetchAdminUsers())
  }, [dispatch])

  const salesData = useMemo(() => {
    const dailySales = new Map()
    orders.forEach(order => {
      if (!order.createdAt || order.status === 'Cancelled') return
      const orderDate = new Date(order.createdAt)
      if (Number.isNaN(orderDate.getTime())) return
      const key = getDayKey(orderDate)
      dailySales.set(key, (dailySales.get(key) || 0) + (Number(order.total) || 0))
    })

    const today = new Date()
    const recentDays = []

    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date(today)
      date.setDate(today.getDate() - offset)
      const key = getDayKey(date)
      recentDays.push({
        date,
        key,
        label: date.toLocaleDateString('en-IN', { weekday: 'short' }),
        value: dailySales.get(key) || 0
      })
    }

    if (recentDays.some(day => day.value > 0) || dailySales.size === 0) {
      return { days: recentDays, periodLabel: 'Last 7 days' }
    }

    const latestSaleDate = new Date(`${[...dailySales.keys()].sort().at(-1)}T12:00:00`)
    const historicalDays = []
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date(latestSaleDate)
      date.setDate(latestSaleDate.getDate() - offset)
      const key = getDayKey(date)
      historicalDays.push({
        date,
        key,
        label: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        value: dailySales.get(key) || 0
      })
    }

    return { days: historicalDays, periodLabel: 'Latest sales' }
  }, [orders])

  const revenue = orders
    .filter(order => order.status !== 'Cancelled')
    .reduce((total, order) => total + (Number(order.total) || 0), 0)
  const pendingOrders = orders.filter(order =>
    ['Placed', 'Processing', 'Shipped'].includes(order.status)
  ).length
  const lowStock = products.filter(product => Number(product.stock) <= 10).length

  const chartWidth = 700
  const chartHeight = 260
  const plotLeft = 48
  const plotRight = 20
  const plotTop = 20
  const plotBottom = 40
  const plotWidth = chartWidth - plotLeft - plotRight
  const plotHeight = chartHeight - plotTop - plotBottom
  const chartMax = Math.max(...salesData.days.map(day => day.value), 1)
  const points = salesData.days.map((day, index) => {
    const x = plotLeft + (plotWidth * index) / (salesData.days.length - 1)
    const y = plotTop + plotHeight - (day.value / chartMax) * plotHeight
    return { ...day, x, y }
  })
  const linePoints = points.map(point => `${point.x},${point.y}`).join(' ')
  const areaPoints = `${plotLeft},${plotTop + plotHeight} ${linePoints} ${plotLeft + plotWidth},${plotTop + plotHeight}`

  const formatMoney = value =>
    `₹${Number(value).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`

  return (
    <section className="admin-page admin-overview">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Track store performance and recent activity.</p>
        </div>
        <span className="admin-count-badge">{salesData.periodLabel}</span>
      </div>

      <div className="admin-stat-grid">
        <article className="admin-stat-card">
          <span className="admin-stat-icon">₹</span>
          <div>
            <p>Total revenue</p>
            <strong>{formatMoney(revenue)}</strong>
            <small>Excluding cancelled orders</small>
          </div>
        </article>
        <article className="admin-stat-card">
          <span className="admin-stat-icon">▤</span>
          <div>
            <p>Orders</p>
            <strong>{orders.length}</strong>
            <small>{pendingOrders} in fulfillment</small>
          </div>
        </article>
        <article className="admin-stat-card">
          <span className="admin-stat-icon">♙</span>
          <div>
            <p>Customers</p>
            <strong>{users.length}</strong>
            <small>Registered accounts</small>
          </div>
        </article>
        <article className="admin-stat-card">
          <span className="admin-stat-icon">▦</span>
          <div>
            <p>Low stock</p>
            <strong>{lowStock}</strong>
            <small>Products at 10 units or less</small>
          </div>
        </article>
      </div>

      <div className="admin-chart-card">
        <div className="admin-chart-heading">
          <div>
            <span className="admin-eyebrow">SALES</span>
            <h2>Revenue trend</h2>
          </div>
          <strong>{formatMoney(salesData.days.reduce((total, day) => total + day.value, 0))}</strong>
        </div>

        <div className="admin-chart-wrap">
          <svg
            className="admin-sales-chart"
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            role="img"
            aria-label="Revenue over the last seven days"
          >
            {[0, 1, 2, 3, 4].map(index => {
              const y = plotTop + (plotHeight * index) / 4
              const value = chartMax - (chartMax * index) / 4
              return (
                <g key={index}>
                  <line
                    x1={plotLeft}
                    y1={y}
                    x2={chartWidth - plotRight}
                    y2={y}
                    className="admin-chart-grid-line"
                  />
                  <text x={plotLeft - 10} y={y + 4} textAnchor="end" className="admin-chart-value">
                    {value >= 1000 ? `${(value / 1000).toFixed(1)}k` : Math.round(value)}
                  </text>
                </g>
              )
            })}

            <polygon points={areaPoints} className="admin-chart-area" />
            <polyline points={linePoints} className="admin-chart-line" />

            {salesData.days.every(day => day.value === 0) && (
              <text
                x={plotLeft + plotWidth / 2}
                y={plotTop + plotHeight / 2}
                textAnchor="middle"
                className="admin-chart-empty"
              >
                No sales recorded yet
              </text>
            )}

            {points.map(point => (
              <g key={point.key}>
                <circle cx={point.x} cy={point.y} r="5" className="admin-chart-point" />
                <text
                  x={point.x}
                  y={chartHeight - 10}
                  textAnchor="middle"
                  className="admin-chart-label"
                >
                  {point.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </section>
  )
}

export default AdminOverview
