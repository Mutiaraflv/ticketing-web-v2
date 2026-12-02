import { useState } from '#imports'

const USER_STORAGE_KEY = 'tickounn_user'
const ORDERS_STORAGE_KEY = 'tickounn_orders'

/**
 * Composable ringan untuk status autentikasi & riwayat pesanan di client.
 * Hanya menyimpan JSON kecil di localStorage tanpa dependensi tambahan.
 */
export function useAuth() {
  const user = useState('tickounn_auth_user', () => null)
  const orders = useState('tickounn_auth_orders', () => [])
  const initialized = useState('tickounn_auth_initialized', () => false)

  function initAuth() {
    if (initialized.value || typeof window === 'undefined') return
    initialized.value = true

    try {
      const rawUser = localStorage.getItem(USER_STORAGE_KEY)
      if (rawUser) {
        const parsed = JSON.parse(rawUser)
        if (parsed && parsed.email) {
          user.value = {
            name: parsed.name || parsed.email.split('@')[0],
            email: parsed.email,
            phone: parsed.phone || '',
            role: parsed.role || (parsed.email.toLowerCase().startsWith('admin@') ? 'admin' : 'user'),
          }
        }
      }

      const rawOrders = localStorage.getItem(ORDERS_STORAGE_KEY)
      if (rawOrders) {
        const parsedOrders = JSON.parse(rawOrders)
        if (Array.isArray(parsedOrders)) {
          orders.value = parsedOrders
        }
      }
    } catch {
      // Abaikan data korup di localStorage
    }
  }

  function persistUser(nextUser) {
    user.value = nextUser
    if (typeof window !== 'undefined') {
      if (nextUser) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser))
      } else {
        localStorage.removeItem(USER_STORAGE_KEY)
      }
    }
  }

  function loginUser({ email, name, role }) {
    const cleanEmail = email.trim()
    const resolvedRole =
      role || (cleanEmail.toLowerCase().startsWith('admin@') ? 'admin' : 'user')

    persistUser({
      name: (name || cleanEmail.split('@')[0]).trim(),
      email: cleanEmail,
      phone: user.value?.phone || '',
      role: resolvedRole,
    })
  }

  function registerUser({ name, email, phone }) {
    const cleanEmail = email.trim()
    persistUser({
      name: name.trim(),
      email: cleanEmail,
      phone: (phone || '').trim(),
      role: cleanEmail.toLowerCase().startsWith('admin@') ? 'admin' : 'user',
    })
  }

  function updateProfile({ name, phone }) {
    if (!user.value) return
    persistUser({
      ...user.value,
      name: name.trim() || user.value.name,
      phone: (phone || '').trim(),
    })
  }

  function logoutUser() {
    persistUser(null)
  }

  function addOrder(order) {
    const nextOrders = [order, ...orders.value].slice(0, 30)
    orders.value = nextOrders
    if (typeof window !== 'undefined') {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders))
    }
  }

  return {
    user,
    orders,
    initAuth,
    loginUser,
    registerUser,
    updateProfile,
    logoutUser,
    addOrder,
  }
}
