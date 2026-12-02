<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '~/composables/useAuth'
import { useCart } from '~/composables/useCart'
import { useEventsStore } from '~/composables/useEventsStore'

const route = useRoute()
const router = useRouter()
const { user, initAuth, addOrder } = useAuth()
const { initCart, addToCart } = useCart()
const { initEvents, getEventDetailById, getRelated } = useEventsStore()

const addedToCartFeedback = ref(false)

onMounted(() => {
  initAuth()
  initCart()
  initEvents()
})

const eventId = computed(() => route.params.id)
const event = computed(() => getEventDetailById(eventId.value))
const relatedEvents = computed(() => getRelated(eventId.value, 3))

// State Pilihan Kategori Tiket
const selectedTier = ref(null)
const quantity = ref(1)
const activeTab = ref('deskripsi')

// Checkout Modal State
const isCheckoutOpen = ref(false)
const isBookingSuccess = ref(false)
const buyerName = ref('')
const buyerEmail = ref('')
const buyerPhone = ref('')
const paymentMethod = ref('qris')
const orderInvoiceId = ref('')

// Inisialisasi tier awal saat event dimuat
watch(
  event,
  (newEvent) => {
    if (newEvent && newEvent.tiers && newEvent.tiers.length) {
      // Pilih tier pertama yang tersedia jika ada
      const firstAvailable = newEvent.tiers.find((t) => t.status !== 'habis') || newEvent.tiers[0]
      selectedTier.value = firstAvailable
      quantity.value = 1
    }
  },
  { immediate: true }
)

// Perhitungan Harga & Pajak Real-time
const baseSubtotal = computed(() => {
  if (!selectedTier.value) return 0
  return selectedTier.value.price * quantity.value
})

const taxAmount = computed(() => {
  return Math.round(baseSubtotal.value * 0.1) // Pajak Hiburan 10%
})

const serviceFee = computed(() => {
  return 5000 * quantity.value // Biaya platform Rp5.000 per tiket
})

const grandTotal = computed(() => {
  return baseSubtotal.value + taxAmount.value + serviceFee.value
})

function formatRupiah(amount) {
  return `Rp${amount.toLocaleString('id-ID')}`
}

function selectTier(tier) {
  if (tier.status === 'habis') return
  selectedTier.value = tier
}

function incrementQty() {
  if (quantity.value < 4) {
    quantity.value += 1
  }
}

function decrementQty() {
  if (quantity.value > 1) {
    quantity.value -= 1
  }
}

function imageUrl(image, width = 1200) {
  return `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=82`
}

function openCheckoutModal() {
  if (!selectedTier.value || selectedTier.value.status === 'habis') return
  if (user.value) {
    buyerName.value = buyerName.value || user.value.name || ''
    buyerEmail.value = buyerEmail.value || user.value.email || ''
    buyerPhone.value = buyerPhone.value || user.value.phone || ''
  }
  isBookingSuccess.value = false
  isCheckoutOpen.value = true
}

function closeCheckoutModal() {
  isCheckoutOpen.value = false
}

function handleAddToCart() {
  if (!event.value || !selectedTier.value || selectedTier.value.status === 'habis') return
  addToCart({
    event: event.value,
    tier: selectedTier.value,
    qty: quantity.value,
  })
  addedToCartFeedback.value = true
  setTimeout(() => {
    addedToCartFeedback.value = false
  }, 2400)
}

function processPayment() {
  if (!buyerName.value || !buyerEmail.value || !buyerPhone.value) {
    window.alert('Mohon lengkapi nama, email, dan nomor WhatsApp pemesan.')
    return
  }

  // Buat kode pesanan acak yang realistis
  const randCode = Math.floor(100000 + Math.random() * 900000)
  orderInvoiceId.value = `TCK-${randCode}-${event.value.place.substring(0, 3).toUpperCase()}`
  addOrder({
    invoiceId: orderInvoiceId.value,
    eventId: event.value.id,
    eventName: event.value.name,
    artist: event.value.artist,
    date: event.value.date,
    venue: event.value.venue,
    tierName: selectedTier.value.name,
    qty: quantity.value,
    total: grandTotal.value,
    buyerName: buyerName.value.trim(),
    buyerEmail: buyerEmail.value.trim(),
    createdAt: new Date().toISOString(),
  })
  isBookingSuccess.value = true
}

function finishOrder() {
  isCheckoutOpen.value = false
  buyerName.value = ''
  buyerEmail.value = ''
  buyerPhone.value = ''
}
</script>

<template>
  <div
    class="site mood-cyber palette-midnight heading-condensed body-rounded cards-wide card-look-split card-border-shadow header-glass photos-dramatic spacing-regular buttons-pill decor-glow page-detail detail-layout-slim detail-hero-style-bleed-center"
  >
    <!-- Header Navigasi Konsisten -->
    <SiteHeader active="tiket" />

    <main v-if="event" class="detail-main">
      <!-- Breadcrumb Navigasi -->
      <nav class="detail-breadcrumb-shell" aria-label="Breadcrumb">
        <ol class="detail-breadcrumb">
          <li><NuxtLink to="/">Beranda</NuxtLink></li>
          <li class="separator">/</li>
          <li><NuxtLink to="/tiket">Jelajah Tiket</NuxtLink></li>
          <li class="separator">/</li>
          <li class="current">{{ event.name }}</li>
        </ol>
      </nav>

      <!-- Hero Banner Visual Konser -->
      <section class="detail-hero">
        <div class="detail-hero-backdrop">
          <img :src="imageUrl(event.image, 1400)" :alt="event.name" class="detail-hero-bg-img" />
          <div class="detail-hero-overlay"></div>
          <div class="detail-hero-glow"></div>
        </div>

        <div class="detail-hero-content">
          <div class="detail-badges-row">
            <span class="status-pill" :class="`status-${event.status}`">{{ event.statusLabel }}</span>
            <span class="detail-category-badge">{{ event.category }}</span>
            <span class="detail-city-badge">{{ event.place }}</span>
          </div>

          <h1 class="detail-title">{{ event.name }}</h1>
          <p class="detail-artist-lead">Dipentaskan oleh <strong>{{ event.artist }}</strong></p>

          <div class="detail-quick-specs">
            <div class="spec-item">
              <span class="spec-icon">📅</span>
              <div>
                <span class="spec-label">Hari & Tanggal</span>
                <strong>{{ event.day }}, {{ event.date }}</strong>
              </div>
            </div>
            <div class="spec-item">
              <span class="spec-icon">⏰</span>
              <div>
                <span class="spec-label">Waktu Pertunjukan</span>
                <strong>{{ event.showTime }}</strong>
              </div>
            </div>
            <div class="spec-item">
              <span class="spec-icon">🏛️</span>
              <div>
                <span class="spec-label">Lokasi / Venue</span>
                <strong>{{ event.venue }}</strong>
              </div>
            </div>
            <div class="spec-item">
              <span class="spec-icon">🎟️</span>
              <div>
                <span class="spec-label">Harga Mulai</span>
                <strong class="spec-price-accent">{{ event.price }}</strong>
              </div>
            </div>
          </div>
        </div>

        <div class="detail-hero-poster-frame">
          <img :src="imageUrl(event.image, 1000)" :alt="event.name" class="detail-hero-poster-img" />
        </div>
      </section>

      <!-- Layout 2 Kolom: Konten Utama & Sidebar Ringkasan Pesanan -->
      <div class="detail-container">
        <!-- Kolom Kiri: Pilihan Kategori Tiket & Informasi Konser -->
        <div class="detail-left-col">
          <!-- Section 1: Pilihan Kategori Tiket -->
          <section class="detail-section tier-style-grid2">
            <div class="section-title-wrap">
              <span class="eyebrow"><span class="live-dot"></span> TIKET TERSEDIA</span>
              <h2>Pilih Kategori Tiket</h2>
              <p class="section-sub">Semua tiket resmi dilengkapi kode barcode unik dan garansi akses masuk.</p>
            </div>

            <div class="tiers-grid">
              <div
                v-for="tier in event.tiers"
                :key="tier.id"
                class="tier-card"
                :class="{
                  active: selectedTier?.id === tier.id,
                  'tier-sold-out': tier.status === 'habis'
                }"
                @click="selectTier(tier)"
              >
                <div class="tier-card-top">
                  <div class="tier-radio-indicator">
                    <span class="radio-dot"></span>
                  </div>
                  <div class="tier-name-wrap">
                    <span class="tier-tag">{{ tier.tag }}</span>
                    <h3 class="tier-name">{{ tier.name }}</h3>
                  </div>
                  <div class="tier-price-wrap">
                    <strong class="tier-price">{{ tier.priceFormatted }}</strong>
                    <span class="status-pill-inline" :class="`status-${tier.status}`">{{ tier.statusLabel }}</span>
                  </div>
                </div>

                <div class="tier-perks">
                  <span class="tier-perks-title">Keuntungan & Fasilitas:</span>
                  <ul>
                    <li v-for="(perk, pIdx) in tier.perks" :key="pIdx">
                      <span class="perk-check">✓</span> {{ perk }}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <!-- Section 2: Tab Navigasi Informasi Konser (Tab Kiri) -->
          <section class="detail-section info-tabs-section info-style-vertical">
            <div class="info-tabs-nav">
              <button
                type="button"
                class="info-tab-btn"
                :class="{ active: activeTab === 'deskripsi' }"
                @click="activeTab = 'deskripsi'"
              >
                Deskripsi Acara
              </button>
              <button
                type="button"
                class="info-tab-btn"
                :class="{ active: activeTab === 'rundown' }"
                @click="activeTab = 'rundown'"
              >
                Rundown Jadwal
              </button>
              <button
                type="button"
                class="info-tab-btn"
                :class="{ active: activeTab === 'denah' }"
                @click="activeTab = 'denah'"
              >
                Denah Panggung
              </button>
              <button
                type="button"
                class="info-tab-btn"
                :class="{ active: activeTab === 'ketentuan' }"
                @click="activeTab = 'ketentuan'"
              >
                Syarat & Ketentuan
              </button>
            </div>

            <!-- Tab 1: Deskripsi Acara -->
            <div v-if="activeTab === 'deskripsi'" class="info-tab-content tab-fade">
              <h3>Tentang Pertunjukan Ini</h3>
              <p class="desc-paragraph">{{ event.description }}</p>

              <div class="highlight-boxes-grid">
                <div class="highlight-box">
                  <span class="highlight-icon">01</span>
                  <h4>Sistem Audio Line-Array</h4>
                  <p>Kejelasan vokal dan dinamika instrumen terdengar presisi hingga baris penonton terjauh.</p>
                </div>
                <div class="highlight-box">
                  <span class="highlight-icon">02</span>
                  <h4>Tata Cahaya Sinematik</h4>
                  <p>Pertunjukan visual panggung purnawaktu dirancang oleh penata visual konser internasional.</p>
                </div>
                <div class="highlight-box">
                  <span class="highlight-icon">03</span>
                  <h4>Akses Aman & Teratur</h4>
                  <p>Pemeriksaan tiket digital cepat dan jalur ramah bagi seluruh pengunjung konser.</p>
                </div>
              </div>
            </div>

            <!-- Tab 2: Rundown Jadwal -->
            <div v-else-if="activeTab === 'rundown'" class="info-tab-content tab-fade">
              <h3>Jadwal & Agenda Pelaksanaan</h3>
              <p class="desc-paragraph">Harap hadir tepat waktu untuk menghindari kepadatan di gerbang penukaran wristband.</p>

              <div class="rundown-timeline">
                <div class="rundown-step">
                  <div class="rundown-time">15:00 WIB</div>
                  <div class="rundown-marker"></div>
                  <div class="rundown-info">
                    <h4>Buka Loket Penukaran Wristband</h4>
                    <p>Tunjukkan barcode e-tiket dan KTP asli pemesan di loket utama Tickounn.</p>
                  </div>
                </div>
                <div class="rundown-step">
                  <div class="rundown-time">{{ event.doorsOpen }}</div>
                  <div class="rundown-marker"></div>
                  <div class="rundown-info">
                    <h4>Pintu Hall Konser Dibuka</h4>
                    <p>Akses masuk menuju area berdiri dan tribun sesuai kategori tiket.</p>
                  </div>
                </div>
                <div class="rundown-step">
                  <div class="rundown-time">18:30 WIB</div>
                  <div class="rundown-marker"></div>
                  <div class="rundown-info">
                    <h4>Penampilan Pembuka (Opening Act)</h4>
                    <p>Penampilan musisi tamu pengiring suasana panggung.</p>
                  </div>
                </div>
                <div class="rundown-step highlight-step">
                  <div class="rundown-time">19:30 WIB</div>
                  <div class="rundown-marker"></div>
                  <div class="rundown-info">
                    <h4>{{ event.name }} - Main Show</h4>
                    <p>Penampilan puncak {{ event.artist }} membawakan setlist album terbaik.</p>
                  </div>
                </div>
                <div class="rundown-step">
                  <div class="rundown-time">22:30 WIB</div>
                  <div class="rundown-marker"></div>
                  <div class="rundown-info">
                    <h4>Selesai & Jalur Keluar Tertib</h4>
                    <p>Pintu evakuasi dan gerbang kepulangan dibuka secara bertahap.</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tab 3: Denah Panggung -->
            <div v-else-if="activeTab === 'denah'" class="info-tab-content tab-fade">
              <h3>Peta Visual Tata Panggung & Area Penonton</h3>
              <p class="desc-paragraph">Pilih posisi ternyamanmu untuk menyaksikan panggung musik megah ini:</p>

              <div class="stage-map-visual">
                <div class="stage-podium">
                  <span class="stage-glow-line"></span>
                  <strong>★ PANGGUNG UTAMA (MAIN STAGE) ★</strong>
                </div>

                <div class="stage-zone zone-vip">
                  <span class="zone-badge">VIP FRONT ROW + SOUNDCHECK</span>
                  <p>Berdiri tepat di depan pagar panggung & area catwalk</p>
                </div>

                <div class="stage-zone zone-festa">
                  <span class="zone-badge">FESTIVAL A</span>
                  <p>Area berdiri berenergi tinggi dengan pandangan frontal langsung</p>
                </div>

                <div class="stage-zone zone-festb">
                  <span class="zone-badge">FESTIVAL B</span>
                  <p>Area berdiri luas di samping dan belakang Festival A</p>
                </div>

                <div class="stage-zone zone-tribune">
                  <span class="zone-badge">TRIBUNE SEATED (BERNOMOR)</span>
                  <p>Tribun bertingkat dengan kursi bernomor dan pandangan panoramik</p>
                </div>

                <div class="stage-amenities">
                  <span>🚻 Toilet Penonton</span>
                  <span>🍔 Area Kuliner F&B</span>
                  <span>👕 Official Merch</span>
                  <span>🩺 Pos Medis</span>
                </div>
              </div>
            </div>

            <!-- Tab 4: Syarat & Ketentuan -->
            <div v-else-if="activeTab === 'ketentuan'" class="info-tab-content tab-fade">
              <h3>Syarat & Ketentuan Nonton Konser</h3>
              <ul class="rules-list">
                <li>
                  <strong>Identitas Resmi:</strong> Pengunjung wajib membawa e-tiket resmi yang diterbitkan Tickounn beserta kartu identitas sah (KTP / SIM / Paspor) yang sesuai dengan nama pemesan.
                </li>
                <li>
                  <strong>Batas Usia:</strong> Penonton di bawah umur 12 tahun wajib didampingi oleh orang tua atau wali dewasa pemegang tiket di kategori yang sama.
                </li>
                <li>
                  <strong>Barang Terlarang:</strong> Dilarang keras membawa kamera profesional (DSLR/Mirrorless/Tele), tripod, tongsis, botol kaca, senjata tajam, kembang api/flare, zat terlarang, serta makanan & minuman dari luar.
                </li>
                <li>
                  <strong>Kebijakan Pengembalian Dana:</strong> Tiket yang telah dibeli tidak dapat ditukar atau dikembalikan (non-refundable), kecuali terjadi pembatalan resmi acara secara sepihak oleh promotor.
                </li>
                <li>
                  <strong>Gelang Wristband:</strong> Gelang wristband yang telah dipasang tidak boleh rusak, terpotong, atau dipindahtangankan selama acara berlangsung.
                </li>
              </ul>
            </div>
          </section>
        </div>

        <!-- Kolom Kanan: Widget Ringkasan & Form Pemesanan Sticky -->
        <aside class="detail-sidebar">
          <div class="order-summary-card">
            <div class="summary-header">
              <span class="summary-badge">RINGKASAN TIKET</span>
              <h3>Pemesanan Kamu</h3>
            </div>

            <div v-if="selectedTier" class="summary-selected-tier">
              <div class="selected-tier-header">
                <div>
                  <span class="tier-tag">{{ selectedTier.tag }}</span>
                  <strong class="selected-tier-name">{{ selectedTier.name }}</strong>
                </div>
                <strong class="selected-tier-price">{{ selectedTier.priceFormatted }}</strong>
              </div>

              <!-- Stepper Jumlah Tiket -->
              <div class="quantity-row">
                <div class="quantity-label">
                  <strong>Jumlah Tiket</strong>
                  <span>Maksimal 4 tiket</span>
                </div>
                <div class="stepper">
                  <button
                    type="button"
                    class="btn-stepper"
                    :disabled="quantity <= 1 || selectedTier.status === 'habis'"
                    @click="decrementQty"
                  >
                    -
                  </button>
                  <span class="qty-number">{{ quantity }}</span>
                  <button
                    type="button"
                    class="btn-stepper"
                    :disabled="quantity >= 4 || selectedTier.status === 'habis'"
                    @click="incrementQty"
                  >
                    +
                  </button>
                </div>
              </div>

              <!-- Rincian Biaya -->
              <div class="price-breakdown">
                <div class="breakdown-item">
                  <span>Harga Tiket ({{ quantity }}x)</span>
                  <span>{{ formatRupiah(baseSubtotal) }}</span>
                </div>
                <div class="breakdown-item">
                  <span>Pajak Daerah & Hiburan (10%)</span>
                  <span>{{ formatRupiah(taxAmount) }}</span>
                </div>
                <div class="breakdown-item">
                  <span>Biaya Layanan Tickounn</span>
                  <span>{{ formatRupiah(serviceFee) }}</span>
                </div>
                <div class="breakdown-total">
                  <span>Total Tagihan</span>
                  <strong class="grand-total-price">{{ formatRupiah(grandTotal) }}</strong>
                </div>
              </div>

              <!-- Tombol Checkout -->
              <button
                type="button"
                class="btn-checkout-cta"
                :disabled="selectedTier.status === 'habis'"
                @click="openCheckoutModal"
              >
                {{ selectedTier.status === 'habis' ? 'Kategori Tiket Habis' : 'Beli Tiket' }}
              </button>

              <button
                type="button"
                class="btn-outline-pill"
                style="width: 100%; margin-top: 10px"
                :disabled="selectedTier.status === 'habis'"
                @click="handleAddToCart"
              >
                {{ addedToCartFeedback ? 'Ditambahkan ke Keranjang ✓' : '+ Tambah ke Keranjang' }}
              </button>

              <NuxtLink
                v-if="addedToCartFeedback"
                to="/keranjang"
                style="display: block; text-align: center; margin-top: 8px; font-size: 13px; color: var(--accent); text-decoration: none; font-weight: 600"
              >
                Lihat Keranjang →
              </NuxtLink>
            </div>

            <div v-else class="empty-tier-selection">
              <p>Pilih kategori tiket di kolom sebelah kiri terlebih dahulu.</p>
            </div>

            <!-- Jaminan Keamanan Transaksi -->
            <div class="trust-guarantees">
              <div class="trust-item">
                <span class="trust-icon">⚡</span>
                <span>E-Tiket langsung terbit dan dikirim instan</span>
              </div>
              <div class="trust-item">
                <span class="trust-icon">🔒</span>
                <span>100% Tiket Resmi & Dijamin Masuk</span>
              </div>
              <div class="trust-item">
                <span class="trust-icon">💳</span>
                <span>Mendukung QRIS, BCA & Mandiri VA</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <!-- Rekomendasi Konser Terkait di Bagian Bawah -->
      <section class="related-events-section">
        <div class="section-title-wrap">
          <span class="eyebrow"><span class="live-dot"></span> PANGGUNG LAINNYA</span>
          <h2>Konser Menarik Lainnya</h2>
          <p class="section-sub">Jangan lewatkan konser spektakuler dari musisi tanah air lainnya.</p>
        </div>

        <div class="related-grid">
          <NuxtLink
            v-for="rel in relatedEvents"
            :key="rel.id"
            :to="`/tiket/${rel.id}`"
            class="related-card"
          >
            <div class="related-image-wrap">
              <img :src="imageUrl(rel.image, 600)" :alt="rel.name" class="related-image" loading="lazy" />
              <span class="status-pill" :class="`status-${rel.status}`">{{ rel.statusLabel }}</span>
              <span class="related-city">📍 {{ rel.place }}</span>
            </div>
            <div class="related-body">
              <p class="related-date">{{ rel.date }} · {{ rel.category }}</p>
              <h3>{{ rel.name }}</h3>
              <p class="related-artist">{{ rel.artist }}</p>
              <div class="related-bottom">
                <span class="related-price">{{ rel.price }}</span>
                <span class="related-cta">Lihat Tiket ↗</span>
              </div>
            </div>
          </NuxtLink>
        </div>
      </section>
    </main>

    <!-- State Jika Acara Tidak Ditemukan -->
    <main v-else class="detail-not-found">
      <div class="not-found-card">
        <span class="not-found-icon">🎸</span>
        <h1>Konser Tidak Ditemukan</h1>
        <p>Maaf, konser yang kamu cari tidak terdaftar atau telah selesai diselenggarakan.</p>
        <NuxtLink to="/tiket" class="btn-back-katalog">← Jelajah Semua Konser</NuxtLink>
      </div>
    </main>

    <!-- MODAL POPUP CHECKOUT & PEMBAYARAN INSTAN -->
    <div v-if="isCheckoutOpen" class="modal-backdrop" @click.self="closeCheckoutModal">
      <div class="modal-dialog">
        <!-- Close Button -->
        <button type="button" class="modal-close-btn" @click="closeCheckoutModal">✕</button>

        <!-- Formulir Pemesanan (Sebelum Bayar) -->
        <div v-if="!isBookingSuccess" class="modal-step-form">
          <div class="modal-header">
            <span class="summary-badge">CHECKOUT TIKET</span>
            <h2>Formulir Pembelian Tiket</h2>
            <p>{{ event?.name }} · {{ selectedTier?.name }} ({{ quantity }} Tiket)</p>
          </div>

          <form @submit.prevent="processPayment">
            <div class="form-group">
              <label for="buyer-name">Nama Lengkap (Sesuai KTP) *</label>
              <input
                id="buyer-name"
                v-model="buyerName"
                type="text"
                required
                placeholder="Contoh: Raden Rangga"
              />
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label for="buyer-email">Alamat Email Aktif *</label>
                <input
                  id="buyer-email"
                  v-model="buyerEmail"
                  type="email"
                  required
                  placeholder="nama@email.com"
                />
              </div>
              <div class="form-group">
                <label for="buyer-phone">Nomor WhatsApp / HP *</label>
                <input
                  id="buyer-phone"
                  v-model="buyerPhone"
                  type="tel"
                  required
                  placeholder="081234567890"
                />
              </div>
            </div>

            <!-- Pilihan Metode Pembayaran -->
            <div class="form-group">
              <label>Metode Pembayaran Resmi</label>
              <div class="payment-methods-grid">
                <label class="payment-option" :class="{ active: paymentMethod === 'qris' }">
                  <input v-model="paymentMethod" type="radio" value="qris" />
                  <span class="payment-icon">📱</span>
                  <div class="payment-desc">
                    <strong>QRIS Instan</strong>
                    <span>BCA, GoPay, OVO, ShopeePay</span>
                  </div>
                </label>
                <label class="payment-option" :class="{ active: paymentMethod === 'bca' }">
                  <input v-model="paymentMethod" type="radio" value="bca" />
                  <span class="payment-icon">🏦</span>
                  <div class="payment-desc">
                    <strong>BCA Virtual Account</strong>
                    <span>Otomatis diverifikasi</span>
                  </div>
                </label>
                <label class="payment-option" :class="{ active: paymentMethod === 'mandiri' }">
                  <input v-model="paymentMethod" type="radio" value="mandiri" />
                  <span class="payment-icon">💳</span>
                  <div class="payment-desc">
                    <strong>Mandiri Livin'</strong>
                    <span>Virtual account terpadu</span>
                  </div>
                </label>
              </div>
            </div>

            <!-- Ringkasan Biaya di Modal -->
            <div class="modal-summary-box">
              <div class="modal-total-row">
                <span>Total yang Harus Dibayar:</span>
                <strong class="modal-total-accent">{{ formatRupiah(grandTotal) }}</strong>
              </div>
              <p class="modal-tax-note">*Sudah termasuk pajak hiburan 10% dan biaya layanan platform.</p>
            </div>

            <button type="submit" class="btn-submit-order">
              Bayar Sekarang ({{ formatRupiah(grandTotal) }}) ↗
            </button>
          </form>
        </div>

        <!-- Tampilan Sukses E-Tiket (Setelah Bayar) -->
        <div v-else class="modal-step-success">
          <div class="success-icon-wrap">
            <span class="success-check">✓</span>
          </div>
          <span class="summary-badge">PEMESANAN BERHASIL</span>
          <h2>Tiket Konsermu Siap!</h2>
          <p class="success-lead">
            Konfirmasi pesanan dan e-tiket resmi telah dikirim ke <strong>{{ buyerEmail }}</strong> dan WhatsApp <strong>{{ buyerPhone }}</strong>.
          </p>

          <!-- Mockup E-Tiket Digital -->
          <div class="e-ticket-card">
            <div class="ticket-header-strip">
              <span class="wordmark-mini">Tick<span>ou</span>nn.</span>
              <span class="ticket-status-ok">LUNAS</span>
            </div>
            <div class="ticket-body">
              <h3 class="ticket-event-name">{{ event?.name }}</h3>
              <p class="ticket-artist-name">{{ event?.artist }}</p>
              <div class="ticket-meta-grid">
                <div>
                  <span class="t-label">Kategori</span>
                  <strong>{{ selectedTier?.name }}</strong>
                </div>
                <div>
                  <span class="t-label">Jumlah</span>
                  <strong>{{ quantity }} Tiket</strong>
                </div>
                <div>
                  <span class="t-label">Tanggal</span>
                  <strong>{{ event?.date }}</strong>
                </div>
                <div>
                  <span class="t-label">Venue</span>
                  <strong>{{ event?.venue }}</strong>
                </div>
              </div>
              <div class="ticket-barcode-wrap">
                <span class="ticket-id-code">KODE BOOKING: {{ orderInvoiceId }}</span>
                <div class="barcode-lines">
                  <span v-for="b in 36" :key="b" class="b-line" :style="{ width: `${(b % 3) * 2 + 2}px` }"></span>
                </div>
                <span class="barcode-hint">Tunjukkan barcode ini saat penukaran wristband di venue</span>
              </div>
            </div>
          </div>

          <button type="button" class="btn-finish-order" @click="finishOrder">
            Selesai & Tutup Jendela
          </button>
        </div>
      </div>
    </div>

    <!-- Footer Konsisten -->
    <footer class="site-footer">
      <p>© 2026 Tickounn. Tiket konser pilihan dengan visual panggung sinematik.</p>
      <NuxtLink to="/tiket">← Jelajah Tiket Lainnya</NuxtLink>
    </footer>
  </div>
</template>
