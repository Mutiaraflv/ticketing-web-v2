<script setup>
import { onMounted, ref, watch } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useCart } from '~/composables/useCart'

const { user, initAuth, addOrder } = useAuth()
const {
  cartItems,
  cartCount,
  subtotal,
  taxAmount,
  serviceFee,
  grandTotal,
  initCart,
  updateQty,
  removeFromCart,
  clearCart,
} = useCart()

const buyerName = ref('')
const buyerEmail = ref('')
const buyerPhone = ref('')
const paymentMethod = ref('qris')
const checkoutDone = ref(false)
const lastInvoiceId = ref('')
const errorMessage = ref('')

onMounted(() => {
  initAuth()
  initCart()
})

watch(
  user,
  (val) => {
    if (val) {
      buyerName.value = buyerName.value || val.name || ''
      buyerEmail.value = buyerEmail.value || val.email || ''
      buyerPhone.value = buyerPhone.value || val.phone || ''
    }
  },
  { immediate: true },
)

function formatRupiah(amount) {
  return `Rp${Number(amount || 0).toLocaleString('id-ID')}`
}

function handleCheckoutCart() {
  errorMessage.value = ''
  if (cartItems.value.length === 0) return

  if (!buyerName.value.trim() || !buyerEmail.value.trim() || !buyerPhone.value.trim()) {
    errorMessage.value = 'Mohon lengkapi nama, email, dan nomor WhatsApp pemesan.'
    return
  }

  const baseCode = Math.floor(100000 + Math.random() * 900000)
  const invoiceId = `TCK-${baseCode}`

  cartItems.value.forEach((item, idx) => {
    const itemSubtotal = item.price * item.qty
    const itemTax = Math.round(itemSubtotal * 0.1)
    const itemFee = item.qty * 5000
    addOrder({
      invoiceId: cartItems.value.length > 1 ? `${invoiceId}-${idx + 1}` : invoiceId,
      eventId: item.eventId,
      eventName: item.eventName,
      artist: item.artist,
      date: item.date,
      venue: item.venue,
      tierName: item.tierName,
      qty: item.qty,
      total: itemSubtotal + itemTax + itemFee,
      buyerName: buyerName.value.trim(),
      buyerEmail: buyerEmail.value.trim(),
      createdAt: new Date().toISOString(),
    })
  })

  lastInvoiceId.value = invoiceId
  checkoutDone.value = true
  clearCart()
}
</script>

<template>
  <div
    class="site mood-cyber palette-midnight heading-condensed body-rounded header-glass buttons-pill decor-glow"
  >
    <SiteHeader active="keranjang" />

    <main class="dashboard-shell">
      <div class="dashboard-head">
        <div>
          <p class="eyebrow">KERANJANG TICKOUNN</p>
          <h1>Keranjang Tiket</h1>
          <p class="dashboard-subtitle">
            Simpan beberapa kategori atau konser sekaligus sebelum melakukan pembayaran.
          </p>
        </div>
        <NuxtLink class="btn-outline-pill" to="/tiket">Tambah Konser Lain ↗</NuxtLink>
      </div>

      <!-- Sukses Checkout -->
      <section v-if="checkoutDone" class="panel-card" style="max-width: 560px">
        <span class="role-badge">Pembayaran Berhasil</span>
        <h2 style="margin: 12px 0 6px; font-size: 24px">Tiketmu sudah terbit!</h2>
        <p class="dashboard-subtitle" style="margin-bottom: 16px">
          Kode pesanan: <strong>{{ lastInvoiceId }}</strong>. Seluruh e-tiket sudah tersimpan di
          halaman Profil &amp; E-Tiket.
        </p>
        <div style="display: flex; gap: 10px; flex-wrap: wrap">
          <NuxtLink class="nav-cta" to="/profil">Lihat E-Tiket Saya</NuxtLink>
          <NuxtLink class="btn-outline-pill" to="/tiket">Jelajah Konser Lagi</NuxtLink>
        </div>
      </section>

      <!-- Keranjang Kosong -->
      <section
        v-else-if="cartItems.length === 0"
        class="panel-card"
        style="max-width: 560px; text-align: center; padding: 36px 24px"
      >
        <h2 style="margin: 0 0 8px; font-size: 22px">Keranjang masih kosong</h2>
        <p class="dashboard-subtitle" style="margin-bottom: 20px">
          Pilih konser dan kategori tiket favoritmu, lalu klik "Tambah ke Keranjang".
        </p>
        <NuxtLink class="nav-cta" to="/tiket">Jelajah Tiket</NuxtLink>
      </section>

      <!-- Daftar Item + Ringkasan Bayar -->
      <div v-else class="profil-grid" style="grid-template-columns: 1fr 370px">
        <!-- Daftar Item Keranjang -->
        <section class="panel-card" aria-labelledby="cart-items-heading">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px">
            <h2 id="cart-items-heading" style="margin: 0; font-size: 20px">
              Daftar Tiket ({{ cartCount }})
            </h2>
            <button type="button" class="btn-outline-pill btn-danger-pill" @click="clearCart">
              Kosongkan
            </button>
          </div>

          <div style="display: flex; flex-direction: column; gap: 12px">
            <article v-for="item in cartItems" :key="item.key" class="ticket-order-card">
              <div style="display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap">
                <div>
                  <NuxtLink
                    :to="`/tiket/${item.eventId}`"
                    style="color: var(--ink); text-decoration: none; font-size: 17px; font-weight: 700"
                  >
                    {{ item.eventName }}
                  </NuxtLink>
                  <p style="margin: 3px 0 0; font-size: 13px; color: var(--muted)">
                    {{ item.artist }} • {{ item.date }} • {{ item.venue }}
                  </p>
                  <p style="margin: 6px 0 0; font-size: 13px; color: var(--accent); font-weight: 600">
                    {{ item.tierName }}
                  </p>
                </div>

                <div style="text-align: right">
                  <strong style="font-size: 16px">{{ formatRupiah(item.price * item.qty) }}</strong>
                  <p style="margin: 2px 0 0; font-size: 12px; color: var(--muted)">
                    {{ formatRupiah(item.price) }} / tiket
                  </p>
                </div>
              </div>

              <div
                style="display: flex; justify-content: space-between; align-items: center; gap: 10px; padding-top: 10px; border-top: 1px solid var(--line)"
              >
                <div style="display: flex; align-items: center; gap: 8px">
                  <button
                    type="button"
                    class="btn-outline-pill"
                    style="padding: 4px 12px"
                    @click="updateQty(item.key, -1)"
                  >
                    -
                  </button>
                  <span style="min-width: 24px; text-align: center; font-weight: 700">
                    {{ item.qty }}
                  </span>
                  <button
                    type="button"
                    class="btn-outline-pill"
                    style="padding: 4px 12px"
                    :disabled="item.qty >= 4"
                    @click="updateQty(item.key, 1)"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  class="btn-outline-pill btn-danger-pill"
                  style="padding: 6px 12px"
                  @click="removeFromCart(item.key)"
                >
                  Hapus
                </button>
              </div>
            </article>
          </div>
        </section>

        <!-- Ringkasan & Checkout -->
        <aside class="panel-card" aria-labelledby="cart-summary-heading">
          <h2 id="cart-summary-heading" style="margin: 0 0 14px; font-size: 20px">
            Ringkasan Pembayaran
          </h2>

          <div style="display: flex; flex-direction: column; gap: 8px; font-size: 13px; margin-bottom: 16px">
            <div style="display: flex; justify-content: space-between">
              <span style="color: var(--muted)">Subtotal ({{ cartCount }} tiket)</span>
              <span>{{ formatRupiah(subtotal) }}</span>
            </div>
            <div style="display: flex; justify-content: space-between">
              <span style="color: var(--muted)">Pajak Hiburan (10%)</span>
              <span>{{ formatRupiah(taxAmount) }}</span>
            </div>
            <div style="display: flex; justify-content: space-between">
              <span style="color: var(--muted)">Biaya Layanan</span>
              <span>{{ formatRupiah(serviceFee) }}</span>
            </div>
            <div
              style="display: flex; justify-content: space-between; padding-top: 10px; border-top: 1px solid var(--line); font-size: 16px; font-weight: 800"
            >
              <span>Total</span>
              <span style="color: var(--accent)">{{ formatRupiah(grandTotal) }}</span>
            </div>
          </div>

          <form style="display: flex; flex-direction: column; gap: 10px" @submit.prevent="handleCheckoutCart">
            <label style="display: flex; flex-direction: column; gap: 5px; font-size: 13px">
              <span>Nama Pemesan</span>
              <input v-model="buyerName" class="admin-input" type="text" placeholder="Nama lengkap" required />
            </label>

            <label style="display: flex; flex-direction: column; gap: 5px; font-size: 13px">
              <span>Email</span>
              <input v-model="buyerEmail" class="admin-input" type="email" placeholder="nama@email.com" required />
            </label>

            <label style="display: flex; flex-direction: column; gap: 5px; font-size: 13px">
              <span>Nomor WhatsApp</span>
              <input v-model="buyerPhone" class="admin-input" type="tel" placeholder="08xxxxxxxxxx" required />
            </label>

            <label style="display: flex; flex-direction: column; gap: 5px; font-size: 13px">
              <span>Metode Pembayaran</span>
              <select v-model="paymentMethod" class="admin-input">
                <option value="qris">QRIS (Instan)</option>
                <option value="va">Virtual Account Bank</option>
                <option value="card">Kartu Kredit / Debit</option>
              </select>
            </label>

            <p v-if="errorMessage" style="margin: 0; font-size: 13px; color: #fca5a5">
              {{ errorMessage }}
            </p>

            <button
              type="submit"
              class="nav-cta"
              style="border: 0; cursor: pointer; width: 100%; justify-content: center; margin-top: 4px"
            >
              Bayar Sekarang ({{ formatRupiah(grandTotal) }})
            </button>
          </form>
        </aside>
      </div>
    </main>
  </div>
</template>
