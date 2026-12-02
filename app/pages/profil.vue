<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '~/composables/useAuth'

const router = useRouter()
const { user, orders, initAuth, updateProfile, logoutUser } = useAuth()

const activeTab = ref('eticket') // 'eticket' | 'riwayat' | 'akun'
const nameInput = ref('')
const phoneInput = ref('')
const saveMessage = ref('')
const expandedTicketId = ref(null)

onMounted(() => {
  initAuth()
})

watch(
  user,
  (val) => {
    if (val) {
      nameInput.value = val.name || ''
      phoneInput.value = val.phone || ''
    }
  },
  { immediate: true },
)

const userInitial = computed(() => {
  if (!user.value?.name) return 'U'
  return user.value.name.trim().charAt(0).toUpperCase()
})

const totalTicketsCount = computed(() =>
  orders.value.reduce((sum, item) => sum + (Number(item.qty) || 1), 0),
)

function handleSaveProfile() {
  updateProfile({
    name: nameInput.value,
    phone: phoneInput.value,
  })
  saveMessage.value = 'Perubahan profil disimpan.'
  setTimeout(() => {
    saveMessage.value = ''
  }, 2500)
}

function handleLogout() {
  logoutUser()
  router.push('/login')
}

function formatRupiah(amount) {
  return `Rp${Number(amount || 0).toLocaleString('id-ID')}`
}

function formatOrderDate(iso) {
  if (!iso) return 'Baru saja'
  try {
    return new Date(iso).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return 'Baru saja'
  }
}
</script>

<template>
  <div
    class="site mood-cyber palette-midnight heading-condensed body-rounded header-glass buttons-pill decor-glow"
  >
    <SiteHeader active="profil" />

    <main class="dashboard-shell">
      <!-- Belum Login -->
      <section v-if="!user" class="profil-hero-card" style="max-width: 560px; margin: 24px auto">
        <p class="eyebrow">AKUN TICKOUNN</p>
        <h1 style="margin: 8px 0 10px; font-size: 32px">Masuk ke Profilmu</h1>
        <p class="dashboard-subtitle" style="margin-bottom: 22px">
          Masuk untuk mengakses e-tiket konser, riwayat transaksi, dan pengaturan akun.
        </p>
        <div style="display: flex; gap: 12px; flex-wrap: wrap">
          <NuxtLink class="nav-cta" to="/login">Masuk Sekarang</NuxtLink>
          <NuxtLink class="btn-outline-pill" to="/register">Daftar Akun</NuxtLink>
        </div>
      </section>

      <!-- Sudah Login -->
      <template v-else>
        <!-- Hero Banner Profil -->
        <section class="profil-hero-card" aria-label="Ringkasan profil">
          <div class="profil-hero-main">
            <div class="profil-identity">
              <span class="profil-avatar-xl">{{ userInitial }}</span>
              <div>
                <div class="profil-name-row">
                  <h1>{{ user.name }}</h1>
                  <span class="role-badge">{{ user.role === 'admin' ? 'Admin' : 'Member' }}</span>
                </div>
                <p class="profil-email">{{ user.email }}</p>
              </div>
            </div>

            <div class="profil-hero-actions">
              <NuxtLink v-if="user.role === 'admin'" class="nav-cta" to="/admin/tiket">
                Kelola Tiket →
              </NuxtLink>
              <button type="button" class="btn-outline-pill btn-danger-pill" @click="handleLogout">
                Keluar
              </button>
            </div>
          </div>

          <div class="profil-stats-strip">
            <div class="profil-stat">
              <span>Total E-Tiket</span>
              <strong>{{ totalTicketsCount }}</strong>
            </div>
            <div class="profil-stat">
              <span>Transaksi</span>
              <strong>{{ orders.length }}</strong>
            </div>
            <div class="profil-stat">
              <span>WhatsApp</span>
              <strong>{{ user.phone || 'Belum diisi' }}</strong>
            </div>
          </div>
        </section>

        <!-- Navigasi Tab -->
        <nav class="profil-tabs" aria-label="Menu profil">
          <button
            type="button"
            class="profil-tab-btn"
            :class="{ active: activeTab === 'eticket' }"
            @click="activeTab = 'eticket'"
          >
            E-Tiket Saya
            <span v-if="orders.length" class="tab-count">{{ orders.length }}</span>
          </button>
          <button
            type="button"
            class="profil-tab-btn"
            :class="{ active: activeTab === 'riwayat' }"
            @click="activeTab = 'riwayat'"
          >
            Riwayat Transaksi
          </button>
          <button
            type="button"
            class="profil-tab-btn"
            :class="{ active: activeTab === 'akun' }"
            @click="activeTab = 'akun'"
          >
            Pengaturan Akun
          </button>
        </nav>

        <!-- TAB 1: E-TIKET SAYA -->
        <section v-if="activeTab === 'eticket'" class="profil-tab-panel">
          <div v-if="orders.length === 0" class="profil-empty">
            <h2>Belum ada e-tiket aktif</h2>
            <p>Tiket konser yang kamu beli akan muncul di sini lengkap dengan kode masuk venue.</p>
            <NuxtLink class="nav-cta" to="/tiket">Jelajah Konser ↗</NuxtLink>
          </div>

          <div v-else class="eticket-grid">
            <article v-for="order in orders" :key="order.invoiceId" class="ticket-pass">
              <div class="ticket-pass-top">
                <div class="ticket-pass-meta">
                  <span class="ticket-code-tag">{{ order.invoiceId }}</span>
                  <span class="role-badge">Aktif</span>
                </div>
                <h3>{{ order.eventName }}</h3>
                <p class="ticket-artist">{{ order.artist }}</p>
                <div class="ticket-info-rows">
                  <span>{{ order.date }}</span>
                  <span>•</span>
                  <span>{{ order.venue }}</span>
                </div>
              </div>

              <div class="ticket-pass-divider" aria-hidden="true">
                <span class="notch-left" />
                <span class="dashed-line" />
                <span class="notch-right" />
              </div>

              <div class="ticket-pass-bottom">
                <div>
                  <span class="ticket-tier-label">{{ order.tierName }}</span>
                  <strong class="ticket-qty">{{ order.qty }} Tiket</strong>
                </div>
                <button
                  type="button"
                  class="btn-outline-pill"
                  @click="
                    expandedTicketId =
                      expandedTicketId === order.invoiceId ? null : order.invoiceId
                  "
                >
                  {{ expandedTicketId === order.invoiceId ? 'Tutup Pass' : 'Lihat Pass' }}
                </button>
              </div>

              <div v-if="expandedTicketId === order.invoiceId" class="ticket-qr-box">
                <svg
                  width="54"
                  height="54"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <path d="M14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM18 18h3v3h-3z" />
                </svg>
                <div>
                  <p class="qr-label">TUNJUKKAN DI PINTU MASUK</p>
                  <p class="qr-code">{{ order.invoiceId }}</p>
                  <p class="qr-holder">Atas nama: {{ order.buyerName }}</p>
                </div>
              </div>
            </article>
          </div>
        </section>

        <!-- TAB 2: RIWAYAT TRANSAKSI -->
        <section v-else-if="activeTab === 'riwayat'" class="profil-tab-panel">
          <div v-if="orders.length === 0" class="profil-empty">
            <h2>Belum ada riwayat transaksi</h2>
            <p>Semua pembayaran tiket yang berhasil akan tercatat otomatis di sini.</p>
            <NuxtLink class="nav-cta" to="/tiket">Cari Tiket</NuxtLink>
          </div>

          <div v-else class="panel-card">
            <div v-for="order in orders" :key="order.invoiceId" class="history-row">
              <div>
                <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">
                  <strong>{{ order.eventName }}</strong>
                  <span class="ticket-code-tag">{{ order.invoiceId }}</span>
                </div>
                <p style="margin: 4px 0 0; font-size: 13px; color: var(--muted)">
                  {{ order.tierName }} × {{ order.qty }} • {{ formatOrderDate(order.createdAt) }}
                </p>
              </div>
              <div style="text-align: right">
                <strong style="font-size: 15px">{{ formatRupiah(order.total) }}</strong>
                <p style="margin: 2px 0 0; font-size: 12px; color: var(--accent); font-weight: 600">
                  Lunas
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- TAB 3: PENGATURAN AKUN -->
        <section v-else class="profil-tab-panel">
          <div class="panel-card" style="max-width: 560px">
            <h2 style="margin: 0 0 6px; font-size: 20px">Informasi Akun</h2>
            <p class="dashboard-subtitle" style="margin-bottom: 18px">
              Perbarui nama tampilan dan nomor WhatsApp untuk mempercepat pengisian saat checkout.
            </p>

            <form class="akun-form" @submit.prevent="handleSaveProfile">
              <label class="akun-field">
                <span>Email Terdaftar</span>
                <input class="admin-input" :value="user.email" type="email" disabled />
              </label>

              <label class="akun-field">
                <span>Nama Tampilan</span>
                <input v-model="nameInput" class="admin-input" type="text" required />
              </label>

              <label class="akun-field">
                <span>Nomor WhatsApp</span>
                <input
                  v-model="phoneInput"
                  class="admin-input"
                  type="tel"
                  placeholder="08xxxxxxxxxx"
                />
              </label>

              <p v-if="saveMessage" style="margin: 0; font-size: 13px; color: var(--accent)">
                {{ saveMessage }}
              </p>

              <div style="display: flex; gap: 10px; margin-top: 4px">
                <button type="submit" class="nav-cta" style="border: 0; cursor: pointer">
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </section>
      </template>
    </main>
  </div>
</template>

<style scoped>
.profil-hero-card {
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  border: 1px solid var(--line);
  padding: 28px;
  background:
    radial-gradient(circle at 90% 10%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 48%),
    color-mix(in srgb, var(--surface) 88%, transparent);
}

.profil-hero-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.profil-identity {
  display: flex;
  align-items: center;
  gap: 18px;
}

.profil-avatar-xl {
  width: 68px;
  height: 68px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--accent) 18%, transparent);
  border: 2px solid color-mix(in srgb, var(--accent) 60%, transparent);
  color: var(--accent);
  font-size: 26px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.profil-name-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.profil-name-row h1 {
  margin: 0;
  font-size: clamp(24px, 3vw, 32px);
  line-height: 1.1;
}

.profil-email {
  margin: 4px 0 0;
  font-size: 14px;
  color: var(--muted);
}

.profil-hero-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.profil-stats-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--line);
}

.profil-stat span {
  display: block;
  font-size: 12px;
  color: var(--muted);
}

.profil-stat strong {
  display: block;
  margin-top: 3px;
  font-size: 16px;
}

.profil-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 24px 0 20px;
}

.profil-tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: color-mix(in srgb, var(--surface) 75%, transparent);
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.profil-tab-btn:hover {
  color: var(--ink);
  border-color: color-mix(in srgb, var(--accent) 45%, var(--line));
}

.profil-tab-btn.active {
  background: color-mix(in srgb, var(--accent) 16%, transparent);
  border-color: var(--accent);
  color: var(--accent);
}

.tab-count {
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  background: var(--accent);
  color: var(--accent-ink);
}

.profil-empty {
  border: 1px dashed var(--line);
  border-radius: 20px;
  padding: 42px 24px;
  text-align: center;
  background: color-mix(in srgb, var(--surface) 50%, transparent);
}

.profil-empty h2 {
  margin: 0 0 8px;
  font-size: 20px;
}

.profil-empty p {
  margin: 0 0 18px;
  color: var(--muted);
  font-size: 14px;
}

.eticket-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 18px;
}

.ticket-pass {
  border-radius: 20px;
  border: 1px solid var(--line);
  background: color-mix(in srgb, var(--surface) 90%, transparent);
  overflow: hidden;
}

.ticket-pass-top {
  padding: 20px 20px 14px;
}

.ticket-pass-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.ticket-code-tag {
  font-family: monospace;
  font-size: 12px;
  font-weight: 700;
  color: var(--accent);
}

.ticket-pass-top h3 {
  margin: 0;
  font-size: 20px;
}

.ticket-artist {
  margin: 4px 0 10px;
  font-size: 14px;
  color: var(--muted);
}

.ticket-info-rows {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--muted);
}

.ticket-pass-divider {
  position: relative;
  display: flex;
  align-items: center;
  height: 18px;
}

.dashed-line {
  width: 100%;
  border-top: 1px dashed var(--line);
}

.notch-left,
.notch-right {
  position: absolute;
  width: 16px;
  height: 16px;
  border-radius: 999px;
  background: var(--page);
  border: 1px solid var(--line);
}

.notch-left {
  left: -9px;
}

.notch-right {
  right: -9px;
}

.ticket-pass-bottom {
  padding: 12px 20px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.ticket-tier-label {
  display: block;
  font-size: 12px;
  color: var(--muted);
}

.ticket-qty {
  font-size: 15px;
}

.ticket-qr-box {
  margin: 0 20px 20px;
  padding: 14px;
  border-radius: 14px;
  background: color-mix(in srgb, var(--accent) 8%, transparent);
  border: 1px dashed color-mix(in srgb, var(--accent) 45%, transparent);
  display: flex;
  align-items: center;
  gap: 14px;
  color: var(--accent);
}

.qr-label {
  margin: 0;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.qr-code {
  margin: 2px 0;
  font-family: monospace;
  font-size: 15px;
  font-weight: 800;
  color: var(--ink);
}

.qr-holder {
  margin: 0;
  font-size: 12px;
  color: var(--muted);
}

.history-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  padding: 14px 0;
  border-bottom: 1px solid var(--line);
}

.history-row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.akun-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.akun-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
}

@media (max-width: 640px) {
  .profil-hero-card {
    padding: 20px;
  }
  .profil-stats-strip {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  .eticket-grid {
    grid-template-columns: 1fr;
  }
}
</style>
