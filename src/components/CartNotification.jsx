import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { clearNotification } from '../redux/Slices/notificationSlice'

function CartNotification() {
  const dispatch = useDispatch()
  const { message, id } = useSelector(state => state.notifications)

  useEffect(() => {
    if (!message) {
      return undefined
    }

    const timeoutId = setTimeout(() => {
      dispatch(clearNotification(id))
    }, 2500)

    return () => clearTimeout(timeoutId)
  }, [dispatch, id, message])

  if (!message) {
    return null
  }

  return (
    <div className="cart-notification" role="status" aria-live="polite">
      {message}
    </div>
  )
}

export default CartNotification
