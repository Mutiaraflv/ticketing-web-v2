import { computed } from 'vue'
import { useState } from '#imports'

const CART_STORAGE_KEY = 'tickounn_cart'

/**
 * Composable keranjang tiket ringan berbasis useState + localStorage.
 */
export function useCart() {
  const cartItems = useState('tickounn_cart_items', () => [])
  const initialized = useState('tickounn_cart_initialized', () => false)

  function initCart() {
    if (initialized.value || typeof window === 'undefined') return
    initialized.value = true

    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          cartItems.value = parsed
        }
      }
    } catch {
      // Abaikan data korup
    }
  }

  function persistCart(nextItems) {
    cartItems.value = nextItems
    if (typeof window !== 'undefined') {
      if (nextItems.length > 0) {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextItems))
      } else {
        localStorage.removeItem(CART_STORAGE_KEY)
      }
    }
  }

  const cartCount = computed(() =>
    cartItems.value.reduce((sum, item) => sum + (Number(item.qty) || 0), 0),
  )

  const subtotal = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.price * item.qty, 0),
  )

  const taxAmount = computed(() => Math.round(subtotal.value * 0.1))
  const serviceFee = computed(() => cartCount.value * 5000)
  const grandTotal = computed(() => subtotal.value + taxAmount.value + serviceFee.value)

  function addToCart({ event, tier, qty = 1 }) {
    if (!event || !tier || tier.status === 'habis') return
    const key = `${event.id}::${tier.id}`
    const existing = cartItems.value.find((item) => item.key === key)

    if (existing) {
      const nextItems = cartItems.value.map((item) =>
        item.key === key ? { ...item, qty: Math.min(4, item.qty + qty) } : item,
      )
      persistCart(nextItems)
      return
    }

    const nextItems = [
      ...cartItems.value,
      {
        key,
        eventId: event.id,
        eventName: event.name,
        artist: event.artist,
        date: event.date,
        place: event.place,
        venue: event.venue,
        tierId: tier.id,
        tierName: tier.name,
        price: tier.price,
        qty: Math.min(4, Math.max(1, qty)),
      },
    ]
    persistCart(nextItems)
  }

  function updateQty(key, delta) {
    const nextItems = cartItems.value
      .map((item) => {
        if (item.key !== key) return item
        const nextQty = item.qty + delta
        if (nextQty < 1) return null
        return { ...item, qty: Math.min(4, nextQty) }
      })
      .filter(Boolean)
    persistCart(nextItems)
  }

  function removeFromCart(key) {
    persistCart(cartItems.value.filter((item) => item.key !== key))
  }

  function clearCart() {
    persistCart([])
  }

  return {
    cartItems,
    cartCount,
    subtotal,
    taxAmount,
    serviceFee,
    grandTotal,
    initCart,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
  }
}
