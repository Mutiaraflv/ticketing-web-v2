import { useState } from '#imports'
import { buildEventDetail, eventsData } from '~/data/events'

const EVENTS_STORAGE_KEY = 'tickounn_custom_events'

/**
 * Store acara/tiket ringan berbasis useState + localStorage.
 * Hanya menulis ke localStorage saat admin menambah, mengedit, atau menghapus data.
 */
export function useEventsStore() {
  const events = useState('tickounn_events_list', () => [...eventsData])
  const initialized = useState('tickounn_events_initialized', () => false)

  function initEvents() {
    if (initialized.value || typeof window === 'undefined') return
    initialized.value = true

    try {
      const raw = localStorage.getItem(EVENTS_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed) && parsed.length > 0) {
          events.value = parsed
        }
      }
    } catch {
      // Tetap gunakan eventsData default
    }
  }

  function persistEvents(nextEvents) {
    events.value = nextEvents
    if (typeof window !== 'undefined') {
      localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(nextEvents))
    }
  }

  function saveEvent(payload) {
    const priceNum = Number(payload.priceNum) || 0
    const formattedPrice = `Rp${priceNum.toLocaleString('id-ID')}`
    const normalized = {
      id: payload.id ? Number(payload.id) : Date.now(),
      name: payload.name.trim(),
      artist: payload.artist.trim(),
      date: payload.date.trim(),
      day: (payload.day || 'SAB').trim().toUpperCase(),
      place: payload.place.trim(),
      venue: payload.venue.trim(),
      price: formattedPrice,
      priceNum,
      category: payload.category || 'Pop',
      image: (payload.image || 'photo-1501386761578-eac5c94b800a').trim(),
      status: payload.status || 'tersedia',
      statusLabel:
        (payload.statusLabel || '').trim() ||
        (payload.status === 'habis'
          ? 'Habis'
          : payload.status === 'sisa_sedikit'
            ? 'Sisa Sedikit'
            : 'Tersedia'),
      featured: Boolean(payload.featured),
      popularity: Number(payload.popularity) || 85,
    }

    const exists = events.value.some((item) => item.id === normalized.id)
    const nextEvents = exists
      ? events.value.map((item) => (item.id === normalized.id ? normalized : item))
      : [normalized, ...events.value]

    persistEvents(nextEvents)
    return normalized
  }

  function deleteEvent(id) {
    const numId = Number(id)
    const nextEvents = events.value.filter((item) => item.id !== numId)
    persistEvents(nextEvents)
  }

  function resetEvents() {
    events.value = [...eventsData]
    if (typeof window !== 'undefined') {
      localStorage.removeItem(EVENTS_STORAGE_KEY)
    }
  }

  function getEventDetailById(id) {
    const numId = Number(id)
    const found = events.value.find((item) => item.id === numId)
    return buildEventDetail(found)
  }

  function getRelated(currentId, limit = 3) {
    const numId = Number(currentId)
    return events.value.filter((item) => item.id !== numId).slice(0, limit)
  }

  return {
    events,
    initEvents,
    saveEvent,
    deleteEvent,
    resetEvents,
    getEventDetailById,
    getRelated,
  }
}
