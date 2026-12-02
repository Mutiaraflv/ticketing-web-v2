<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { categoriesList, citiesList } from '~/data/events'
import { useAuth } from '~/composables/useAuth'
import { useEventsStore } from '~/composables/useEventsStore'

const { user, initAuth, loginUser } = useAuth()
const { events, initEvents, saveEvent, deleteEvent, resetEvents } = useEventsStore()

// 20 Opsi Desain Halaman Utuh (di bawah navbar)
const pageDesign = ref('1')
const designOptions = [
  { id: '1', label: '1. Editorial + Tabel' },
  { id: '2', label: '2. Studio + Grid Poster' },
  { id: '3', label: '3. Sidebar + Split' },
  { id: '4', label: '4. Rail + Live Editor' },
  { id: '5', label: '5. Kanban Status' },
  { id: '6', label: '6. Timeline Jadwal' },
  { id: '7', label: '7. Spotlight + Drawer' },
  { id: '8', label: '8. Ultra Minimalist' },
  { id: '9', label: '9. Daftar Kiri + Form Kanan' },
  { id: '10', label: '10. Tab Genre + Grid' },
  { id: '11', label: '11. Grup Per Kota' },
  { id: '12', label: '12. Matrix Padat' },
  { id: '13', label: '13. Magazine Editorial' },
  { id: '14', label: '14. Accordion Inline' },
  { id: '15', label: '15. Search-First Center' },
  { id: '16', label: '16. Ticket Stub Cards' },
  { id: '17', label: '17. Tabel + Drawer' },
  { id: '18', label: '18. Floating Dock + Grid' },
  { id: '19', label: '19. Brutalist Bordered' },
  { id: '20', label: '20. Bento Dashboard' },
]

const searchQuery = ref('')
const statusFilter = ref('all')
const categoryFilter = ref('Semua')
const expandedId = ref(null)
const isModalOpen = ref(false)
const isDrawerOpen = ref(false)
const isEditing = ref(false)
const feedbackMessage = ref('')

const imagePresets = [
  { label: 'Panggung Konser Pop', value: 'photo-1501386761578-eac5c94b800a' },
  { label: 'Lampu Festival Malam', value: 'photo-1459749411175-04bf5292ceea' },
  { label: 'Suasana Jazz & Akustik', value: 'photo-1514525253161-7a46d19cd819' },
  { label: 'Crowd Arena Besar', value: 'photo-1470229722913-7c0e2dbbafd3' },
]

const form = reactive({
  id: null,
  name: '',
  artist: '',
  date: '',
  day: 'SAB',
  place: 'Jakarta',
  venue: '',
  category: 'Pop',
  priceNum: 250000,
  status: 'tersedia',
  statusLabel: 'Tersedia',
  image: 'photo-1501386761578-eac5c94b800a',
  featured: false,
})

onMounted(() => {
  initAuth()
  initEvents()
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('tickounn_admin_page_design')
    if (saved && designOptions.some((o) => o.id === saved)) {
      pageDesign.value = saved
    }
  }
})

function setPageDesign(id) {
  pageDesign.value = id
  isModalOpen.value = false
  isDrawerOpen.value = false
  expandedId.value = null
  if (typeof window !== 'undefined') {
    localStorage.setItem('tickounn_admin_page_design', id)
  }
}

const categoryOptions = computed(() => categoriesList.filter((c) => c !== 'Semua'))
const cityOptions = computed(() => citiesList.filter((c) => c !== 'Semua Kota'))

const stats = computed(() => ({
  total: events.value.length,
  available: events.value.filter((e) => e.status === 'tersedia').length,
  low: events.value.filter((e) => e.status === 'sisa_sedikit').length,
  soldOut: events.value.filter((e) => e.status === 'habis').length,
}))

const filteredEvents = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  return events.value.filter((item) => {
    const matchText =
      !q || `${item.name} ${item.artist} ${item.place} ${item.venue}`.toLowerCase().includes(q)
    const matchStatus = statusFilter.value === 'all' || item.status === statusFilter.value
    const matchCat = categoryFilter.value === 'Semua' || item.category === categoryFilter.value
    return matchText && matchStatus && matchCat
  })
})

const kanbanColumns = computed(() => [
  { id: 'tersedia', title: 'Tersedia', dotClass: 'c-ok', items: filteredEvents.value.filter((e) => e.status === 'tersedia') },
  { id: 'sisa_sedikit', title: 'Sisa Sedikit', dotClass: 'c-low', items: filteredEvents.value.filter((e) => e.status === 'sisa_sedikit') },
  { id: 'habis', title: 'Habis', dotClass: 'c-out', items: filteredEvents.value.filter((e) => e.status === 'habis') },
])

const groupedByCity = computed(() => {
  const map = {}
  filteredEvents.value.forEach((item) => {
    if (!map[item.place]) map[item.place] = []
    map[item.place].push(item)
  })
  return Object.entries(map)
})

const spotlightEvent = computed(() => filteredEvents.value[0] || events.value[0] || null)

function imageUrl(image, width = 600) {
  return `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=80`
}

function resetForm() {
  isEditing.value = false
  form.id = null
  form.name = ''
  form.artist = ''
  form.date = ''
  form.day = 'SAB'
  form.place = 'Jakarta'
  form.venue = ''
  form.category = 'Pop'
  form.priceNum = 250000
  form.status = 'tersedia'
  form.statusLabel = 'Tersedia'
  form.image = 'photo-1501386761578-eac5c94b800a'
  form.featured = false
}

function openCreateEditor() {
  resetForm()
  if (['7', '13', '17'].includes(pageDesign.value)) {
    isDrawerOpen.value = true
  } else if (!['3', '4', '9', '20'].includes(pageDesign.value)) {
    isModalOpen.value = true
  }
}

function startEdit(item) {
  isEditing.value = true
  form.id = item.id
  form.name = item.name
  form.artist = item.artist
  form.date = item.date
  form.day = item.day
  form.place = item.place
  form.venue = item.venue
  form.category = item.category
  form.priceNum = item.priceNum
  form.status = item.status
  form.statusLabel = item.statusLabel
  form.image = item.image
  form.featured = Boolean(item.featured)

  if (pageDesign.value === '14') {
    expandedId.value = expandedId.value === item.id ? null : item.id
  } else if (['7', '13', '17'].includes(pageDesign.value)) {
    isDrawerOpen.value = true
  } else if (!['3', '4', '9', '20'].includes(pageDesign.value)) {
    isModalOpen.value = true
  }
}

function handleSubmit() {
  if (!form.name.trim() || !form.artist.trim() || !form.date.trim() || !form.venue.trim()) {
    feedbackMessage.value = 'Mohon lengkapi nama acara, artis, tanggal, dan venue.'
    return
  }

  saveEvent({ ...form })
  feedbackMessage.value = isEditing.value
    ? 'Perubahan data tiket berhasil disimpan.'
    : 'Tiket acara baru berhasil diterbitkan.'
  resetForm()
  isModalOpen.value = false
  isDrawerOpen.value = false
  expandedId.value = null
  setTimeout(() => {
    feedbackMessage.value = ''
  }, 2600)
}

function handleDelete(item) {
  deleteEvent(item.id)
  if (form.id === item.id) resetForm()
  if (expandedId.value === item.id) expandedId.value = null
}

function handleResetAll() {
  resetEvents()
  resetForm()
  expandedId.value = null
  feedbackMessage.value = 'Data katalog dikembalikan ke bawaan awal.'
  setTimeout(() => {
    feedbackMessage.value = ''
  }, 2600)
}

function loginAsDemoAdmin() {
  loginUser({ email: 'admin@tickounn.id', name: 'Admin Tickounn', role: 'admin' })
}

function formatRupiah(num) {
  return `Rp${Number(num || 0).toLocaleString('id-ID')}`
}
</script>

<template>
  <div
    class="site mood-cyber palette-midnight heading-condensed body-rounded header-glass buttons-pill decor-glow"
  >
    <!-- Navbar Tetap Dipertahankan -->
    <SiteHeader active="admin" />

    <main class="admin-page-wrap">
      <!-- Guard Akses Admin -->
      <section v-if="user?.role !== 'admin'" class="guard-box">
        <p class="eyebrow">PANEL ADMIN</p>
        <h1>Akses Khusus Pengelola</h1>
        <p>
          Halaman manajemen tiket hanya dapat dibuka dengan akun <strong>Admin</strong>
          (contoh: <code>admin@tickounn.id</code>).
        </p>
        <div style="display: flex; gap: 10px; flex-wrap: wrap">
          <button type="button" class="btn-solid" @click="loginAsDemoAdmin">
            Masuk sebagai Admin Demo
          </button>
          <NuxtLink class="btn-ghost" to="/login">Ke Halaman Masuk</NuxtLink>
        </div>
      </section>

      <template v-else>
        <!-- Bar Penguji 20 Opsi Desain Halaman -->
        <div class="design-tester-bar" role="tablist" aria-label="Pilih opsi desain halaman">
          <div class="tester-top-row">
            <span class="tester-title">Tes Desain Halaman (20 Opsi)</span>
            <select
              :value="pageDesign"
              class="tester-select"
              aria-label="Pilih cepat opsi desain"
              @change="setPageDesign($event.target.value)"
            >
              <option v-for="opt in designOptions" :key="opt.id" :value="opt.id">
                {{ opt.label }}
              </option>
            </select>
          </div>
          <div class="tester-tabs">
            <button
              v-for="opt in designOptions"
              :key="opt.id"
              type="button"
              role="tab"
              class="tester-tab"
              :class="{ active: pageDesign === opt.id }"
              :aria-selected="pageDesign === opt.id"
              @click="setPageDesign(opt.id)"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <p v-if="feedbackMessage" class="toast-msg">{{ feedbackMessage }}</p>

        <!-- OPSI 1: EDITORIAL TERBUKA + TABEL -->
        <div v-if="pageDesign === '1'">
          <header class="opt1-head">
            <div>
              <p class="eyebrow">PANEL ADMIN</p>
              <h1>Kelola Data Tiket</h1>
              <div class="opt1-stats">
                <span><strong>{{ stats.total }}</strong> Total</span><span>·</span>
                <span class="c-ok"><strong>{{ stats.available }}</strong> Tersedia</span><span>·</span>
                <span class="c-low"><strong>{{ stats.low }}</strong> Terbatas</span><span>·</span>
                <span class="c-out"><strong>{{ stats.soldOut }}</strong> Habis</span>
              </div>
            </div>
            <div style="display: flex; gap: 10px; flex-wrap: wrap">
              <NuxtLink class="btn-ghost" to="/tiket">Katalog Publik ↗</NuxtLink>
              <button type="button" class="btn-solid" @click="openCreateEditor">+ Buat Tiket Baru</button>
            </div>
          </header>
          <div class="opt1-strip">
            <input v-model="searchQuery" class="opt1-search" type="search" placeholder="Cari konser, artis, kota, atau venue..." />
            <div class="opt1-filters">
              <button v-for="st in [{ id: 'all', label: 'Semua' }, { id: 'tersedia', label: 'Tersedia' }, { id: 'sisa_sedikit', label: 'Terbatas' }, { id: 'habis', label: 'Habis' }]" :key="st.id" type="button" class="opt1-tab" :class="{ active: statusFilter === st.id }" @click="statusFilter = st.id">{{ st.label }}</button>
              <button type="button" class="btn-mini" @click="handleResetAll">Reset</button>
            </div>
          </div>
          <div class="surface-box">
            <div class="table-scroll">
              <table class="clean-table">
                <thead><tr><th>Konser &amp; Penampil</th><th>Jadwal</th><th>Lokasi</th><th>Kategori</th><th>Harga</th><th>Status</th><th style="text-align: right">Aksi</th></tr></thead>
                <tbody>
                  <tr v-for="item in filteredEvents" :key="item.id">
                    <td><div class="event-cell"><img :src="imageUrl(item.image, 140)" :alt="item.name" /><div><strong>{{ item.name }}</strong><span>{{ item.artist }}</span></div></div></td>
                    <td><strong>{{ item.date }}</strong><span class="sub">{{ item.day }}</span></td>
                    <td><strong>{{ item.place }}</strong><span class="sub">{{ item.venue }}</span></td>
                    <td><span class="tag-pill">{{ item.category }}</span></td>
                    <td><strong class="c-ok">{{ item.price }}</strong></td>
                    <td><span class="status-badge" :class="`is-${item.status}`">{{ item.statusLabel }}</span></td>
                    <td><div class="row-btns"><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- OPSI 2: STUDIO BANNER + GRID POSTER -->
        <div v-else-if="pageDesign === '2'">
          <section class="opt2-hero">
            <div class="opt2-hero-top">
              <div><p class="eyebrow">TICKOUNN STUDIO</p><h1>Manajemen Katalog Konser</h1><p class="muted-lead">Pantau kuota dan terbitkan jadwal pertunjukan dalam tampilan kartu poster.</p></div>
              <div style="display: flex; gap: 10px; flex-wrap: wrap"><button type="button" class="btn-ghost" @click="handleResetAll">Reset Data</button><button type="button" class="btn-solid" @click="openCreateEditor">+ Tambah Konser</button></div>
            </div>
            <div class="opt2-kpis">
              <div class="opt2-kpi"><span>Total</span><strong>{{ stats.total }}</strong></div>
              <div class="opt2-kpi"><span>Tersedia</span><strong class="c-ok">{{ stats.available }}</strong></div>
              <div class="opt2-kpi"><span>Terbatas</span><strong class="c-low">{{ stats.low }}</strong></div>
              <div class="opt2-kpi"><span>Habis</span><strong class="c-out">{{ stats.soldOut }}</strong></div>
            </div>
          </section>
          <div class="opt2-bar">
            <input v-model="searchQuery" class="opt2-search" type="search" placeholder="Cari judul konser, artis, atau kota..." />
            <div style="display: flex; gap: 6px; flex-wrap: wrap">
              <button v-for="st in [{ id: 'all', label: 'Semua' }, { id: 'tersedia', label: 'Tersedia' }, { id: 'sisa_sedikit', label: 'Terbatas' }, { id: 'habis', label: 'Habis' }]" :key="st.id" type="button" class="pill-filter" :class="{ active: statusFilter === st.id }" @click="statusFilter = st.id">{{ st.label }}</button>
            </div>
          </div>
          <div class="poster-grid">
            <article v-for="item in filteredEvents" :key="item.id" class="poster-card">
              <div class="poster-cover"><img :src="imageUrl(item.image, 600)" :alt="item.name" /><span class="tag-pill poster-cat">{{ item.category }}</span><span class="status-badge poster-st" :class="`is-${item.status}`">{{ item.statusLabel }}</span></div>
              <div class="poster-info">
                <span class="poster-date">{{ item.day }}, {{ item.date }} · {{ item.place }}</span><h3>{{ item.name }}</h3><p class="poster-art">{{ item.artist }}</p><p class="sub">{{ item.venue }}</p>
                <div class="poster-foot"><strong class="c-ok">{{ item.price }}</strong><div class="row-btns"><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div></div>
              </div>
            </article>
          </div>
        </div>

        <!-- OPSI 3: SIDEBAR KIRI + SPLIT KANAN -->
        <div v-else-if="pageDesign === '3'" class="opt3-layout">
          <aside class="opt3-sidebar surface-box">
            <p class="eyebrow">ADMIN DESK</p><h2>Kelola Tiket</h2><p class="sub" style="margin-bottom: 16px">Filter cepat &amp; ringkasan katalog</p>
            <div class="opt3-stat-list">
              <button type="button" class="opt3-nav-btn" :class="{ active: statusFilter === 'all' }" @click="statusFilter = 'all'"><span>Semua Acara</span><strong>{{ stats.total }}</strong></button>
              <button type="button" class="opt3-nav-btn" :class="{ active: statusFilter === 'tersedia' }" @click="statusFilter = 'tersedia'"><span>Tersedia</span><strong class="c-ok">{{ stats.available }}</strong></button>
              <button type="button" class="opt3-nav-btn" :class="{ active: statusFilter === 'sisa_sedikit' }" @click="statusFilter = 'sisa_sedikit'"><span>Sisa Sedikit</span><strong class="c-low">{{ stats.low }}</strong></button>
              <button type="button" class="opt3-nav-btn" :class="{ active: statusFilter === 'habis' }" @click="statusFilter = 'habis'"><span>Habis</span><strong class="c-out">{{ stats.soldOut }}</strong></button>
            </div>
            <div class="opt3-side-actions">
              <button type="button" class="btn-solid" style="width: 100%; justify-content: center" @click="resetForm">+ Form Tiket Baru</button>
              <button type="button" class="btn-ghost" style="width: 100%; justify-content: center" @click="handleResetAll">Reset Data Awal</button>
            </div>
          </aside>
          <div class="opt3-main">
            <section class="surface-box" style="padding: 20px">
              <div class="panel-top"><h3>{{ isEditing ? `Edit: ${form.name}` : 'Buat Tiket Acara Baru' }}</h3><button v-if="isEditing" type="button" class="btn-mini" @click="resetForm">Batal Edit</button></div>
              <form class="form-grid" @submit.prevent="handleSubmit">
                <label><span>Nama Acara</span><input v-model="form.name" type="text" placeholder="Senja di Kota" required /></label>
                <label><span>Artis</span><input v-model="form.artist" type="text" placeholder="Nadin Amizah" required /></label>
                <label><span>Tanggal</span><input v-model="form.date" type="text" placeholder="14 Des 2026" required /></label>
                <label><span>Kota</span><select v-model="form.place"><option v-for="c in cityOptions" :key="c" :value="c">{{ c }}</option></select></label>
                <label class="f-full"><span>Venue</span><input v-model="form.venue" type="text" placeholder="Basket Hall GBK Senayan" required /></label>
                <label><span>Kategori</span><select v-model="form.category"><option v-for="c in categoryOptions" :key="c" :value="c">{{ c }}</option></select></label>
                <label><span>Harga (Rp)</span><input v-model.number="form.priceNum" type="number" min="0" step="5000" required /></label>
                <label><span>Status</span><select v-model="form.status"><option value="tersedia">Tersedia</option><option value="sisa_sedikit">Sisa Sedikit</option><option value="habis">Habis</option></select></label>
                <label><span>Label Status</span><input v-model="form.statusLabel" type="text" placeholder="Tersedia" /></label>
                <label class="f-full"><span>Foto</span><select v-model="form.image"><option v-for="p in imagePresets" :key="p.value" :value="p.value">{{ p.label }}</option></select></label>
                <div class="f-full"><button type="submit" class="btn-solid">{{ isEditing ? 'Simpan Perubahan' : 'Terbitkan Tiket' }}</button></div>
              </form>
            </section>
            <section class="surface-box" style="padding: 20px">
              <div class="panel-top"><h3>Daftar Acara ({{ filteredEvents.length }})</h3><input v-model="searchQuery" class="opt3-search" type="search" placeholder="Cari acara..." /></div>
              <div class="split-list">
                <article v-for="item in filteredEvents" :key="item.id" class="split-row">
                  <div class="event-cell"><img :src="imageUrl(item.image, 120)" :alt="item.name" /><div><strong>{{ item.name }}</strong><span>{{ item.artist }} · {{ item.date }} · {{ item.place }}</span></div></div>
                  <div class="row-btns"><strong class="c-ok" style="font-size: 13px">{{ item.price }}</strong><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div>
                </article>
              </div>
            </section>
          </div>
        </div>

        <!-- OPSI 4: RAIL KIRI + LIVE PREVIEW EDITOR KANAN -->
        <div v-else-if="pageDesign === '4'" class="opt4-wrap">
          <div class="opt4-topbar">
            <div><strong>Editor Tiket Langsung</strong><span class="sub"> — Pilih acara di kiri untuk langsung ubah &amp; lihat preview-nya.</span></div>
            <div style="display: flex; gap: 8px"><button type="button" class="btn-mini" @click="handleResetAll">Reset</button><button type="button" class="btn-solid" style="padding: 7px 14px" @click="resetForm">+ Acara Baru</button></div>
          </div>
          <div class="opt4-grid">
            <aside class="surface-box opt4-rail">
              <div style="padding: 12px"><input v-model="searchQuery" class="opt4-search" type="search" placeholder="Filter nama / artis..." /></div>
              <div class="opt4-list">
                <button v-for="item in filteredEvents" :key="item.id" type="button" class="opt4-item" :class="{ active: form.id === item.id }" @click="startEdit(item)">
                  <div><strong>{{ item.name }}</strong><span>{{ item.artist }} · {{ item.price }}</span></div>
                  <span class="dot" :class="`is-${item.status}`" />
                </button>
              </div>
            </aside>
            <section class="surface-box" style="padding: 22px">
              <div class="panel-top"><h2 style="margin: 0; font-size: 20px">{{ isEditing ? `Mengedit: ${form.name}` : 'Buat Acara Baru' }}</h2><button v-if="isEditing" type="button" class="btn-mini is-del" @click="handleDelete({ id: form.id })">Hapus Acara Ini</button></div>
              <div class="live-preview"><img :src="imageUrl(form.image, 360)" :alt="form.name || 'Preview'" /><div><span class="status-badge" :class="`is-${form.status}`">{{ form.statusLabel || 'Tersedia' }}</span><h3>{{ form.name || 'Judul Konser Baru' }}</h3><p class="sub">{{ form.artist || 'Nama Penampil' }} · {{ form.date || 'Tanggal' }} · {{ form.place }}</p><strong class="c-ok" style="display: block; margin-top: 6px">{{ formatRupiah(form.priceNum) }}</strong></div></div>
              <form class="form-grid" style="margin-top: 16px" @submit.prevent="handleSubmit">
                <label><span>Nama Acara</span><input v-model="form.name" type="text" required /></label>
                <label><span>Artis</span><input v-model="form.artist" type="text" required /></label>
                <label><span>Tanggal</span><input v-model="form.date" type="text" required /></label>
                <label><span>Kota</span><select v-model="form.place"><option v-for="c in cityOptions" :key="c" :value="c">{{ c }}</option></select></label>
                <label class="f-full"><span>Venue</span><input v-model="form.venue" type="text" required /></label>
                <label><span>Kategori</span><select v-model="form.category"><option v-for="c in categoryOptions" :key="c" :value="c">{{ c }}</option></select></label>
                <label><span>Harga (Rp)</span><input v-model.number="form.priceNum" type="number" min="0" step="5000" required /></label>
                <label><span>Status</span><select v-model="form.status"><option value="tersedia">Tersedia</option><option value="sisa_sedikit">Sisa Sedikit</option><option value="habis">Habis</option></select></label>
                <label><span>Label Status</span><input v-model="form.statusLabel" type="text" /></label>
                <label class="f-full"><span>Foto</span><select v-model="form.image"><option v-for="p in imagePresets" :key="p.value" :value="p.value">{{ p.label }}</option></select></label>
                <div class="f-full"><button type="submit" class="btn-solid">{{ isEditing ? 'Simpan Perubahan' : 'Terbitkan Tiket' }}</button></div>
              </form>
            </section>
          </div>
        </div>

        <!-- OPSI 5: KANBAN STATUS -->
        <div v-else-if="pageDesign === '5'">
          <div class="opt4-topbar">
            <div><h1 style="margin: 0; font-size: 26px">Papan Status Tiket</h1><span class="sub">Pantau distribusi tiket berdasarkan ketersediaan stok.</span></div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap"><input v-model="searchQuery" class="opt3-search" type="search" placeholder="Cari konser..." /><button type="button" class="btn-mini" @click="handleResetAll">Reset</button><button type="button" class="btn-solid" @click="openCreateEditor">+ Buat Tiket</button></div>
          </div>
          <div class="kanban-grid">
            <section v-for="col in kanbanColumns" :key="col.id" class="kanban-col surface-box">
              <div class="kanban-head"><strong :class="col.dotClass">{{ col.title }}</strong><span class="tag-pill">{{ col.items.length }}</span></div>
              <div class="kanban-items">
                <article v-for="item in col.items" :key="item.id" class="kanban-card">
                  <div class="kanban-card-top"><span class="tag-pill">{{ item.category }}</span><strong class="c-ok" style="font-size: 13px">{{ item.price }}</strong></div>
                  <h4>{{ item.name }}</h4><p class="sub">{{ item.artist }} · {{ item.date }}</p><p class="sub">{{ item.place }} — {{ item.venue }}</p>
                  <div class="kanban-foot"><span class="sub">{{ item.statusLabel }}</span><div class="row-btns"><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div></div>
                </article>
              </div>
            </section>
          </div>
        </div>

        <!-- OPSI 6: TIMELINE JADWAL -->
        <div v-else-if="pageDesign === '6'">
          <header class="opt1-head">
            <div><p class="eyebrow">RUNDOWN ACARA</p><h1>Kalender &amp; Jadwal Tiket</h1></div>
            <div style="display: flex; gap: 10px; flex-wrap: wrap"><input v-model="searchQuery" class="opt3-search" type="search" placeholder="Cari jadwal..." /><button type="button" class="btn-ghost" @click="handleResetAll">Reset</button><button type="button" class="btn-solid" @click="openCreateEditor">+ Jadwal Baru</button></div>
          </header>
          <div class="timeline-list">
            <article v-for="item in filteredEvents" :key="item.id" class="timeline-row">
              <div class="timeline-date-box"><span class="t-day">{{ item.day }}</span><strong class="t-date">{{ item.date }}</strong></div>
              <div class="timeline-card surface-box">
                <div class="event-cell"><img :src="imageUrl(item.image, 160)" :alt="item.name" /><div><div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap"><strong style="font-size: 16px">{{ item.name }}</strong><span class="status-badge" :class="`is-${item.status}`">{{ item.statusLabel }}</span></div><span>{{ item.artist }} · {{ item.place }} ({{ item.venue }})</span></div></div>
                <div class="row-btns"><strong class="c-ok" style="margin-right: 6px">{{ item.price }}</strong><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div>
              </div>
            </article>
          </div>
        </div>

        <!-- OPSI 7: SPOTLIGHT + DRAWER -->
        <div v-else-if="pageDesign === '7'">
          <section v-if="spotlightEvent" class="spotlight-banner surface-box">
            <img :src="imageUrl(spotlightEvent.image, 1000)" :alt="spotlightEvent.name" class="spotlight-bg" /><div class="spotlight-scrim" />
            <div class="spotlight-content">
              <div><span class="status-badge" :class="`is-${spotlightEvent.status}`">Sorotan Utama · {{ spotlightEvent.statusLabel }}</span><h2>{{ spotlightEvent.name }}</h2><p>{{ spotlightEvent.artist }} · {{ spotlightEvent.date }} · {{ spotlightEvent.venue }}</p></div>
              <div style="display: flex; gap: 10px; flex-wrap: wrap"><button type="button" class="btn-ghost" @click="startEdit(spotlightEvent)">Edit Sorotan</button><button type="button" class="btn-solid" @click="openCreateEditor">+ Buat Tiket Baru</button></div>
            </div>
          </section>
          <div class="opt1-strip"><input v-model="searchQuery" class="opt1-search" type="search" placeholder="Cari acara untuk diedit di drawer kanan..." /><button type="button" class="btn-mini" @click="handleResetAll">Reset Data</button></div>
          <div class="two-col-cards">
            <article v-for="item in filteredEvents" :key="item.id" class="surface-box h-card">
              <img :src="imageUrl(item.image, 320)" :alt="item.name" class="h-card-img" />
              <div class="h-card-body">
                <div style="display: flex; justify-content: space-between; gap: 8px"><span class="tag-pill">{{ item.category }}</span><span class="status-badge" :class="`is-${item.status}`">{{ item.statusLabel }}</span></div>
                <h3>{{ item.name }}</h3><p class="sub">{{ item.artist }} · {{ item.date }}</p>
                <div class="poster-foot"><strong class="c-ok">{{ item.price }}</strong><div class="row-btns"><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div></div>
              </div>
            </article>
          </div>
        </div>

        <!-- OPSI 8: ULTRA-MINIMALIST -->
        <div v-else-if="pageDesign === '8'" class="ultra-wrap">
          <div class="ultra-head">
            <h1>Tiket ({{ filteredEvents.length }})</h1>
            <div class="ultra-actions"><input v-model="searchQuery" class="opt1-search" type="search" placeholder="Ketik untuk mencari..." /><button type="button" class="btn-mini" @click="handleResetAll">Reset</button><button type="button" class="btn-solid" style="padding: 8px 15px" @click="openCreateEditor">+ Baru</button></div>
          </div>
          <div class="ultra-rows">
            <article v-for="item in filteredEvents" :key="item.id" class="ultra-row">
              <div class="ultra-left"><span class="dot" :class="`is-${item.status}`" /><strong>{{ item.name }}</strong><span class="sub">{{ item.artist }}</span></div>
              <div class="ultra-mid"><span class="sub">{{ item.date }} · {{ item.place }}</span></div>
              <div class="ultra-right"><strong class="c-ok" style="font-size: 13px">{{ item.price }}</strong><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div>
            </article>
          </div>
        </div>

        <!-- OPSI 9: DAFTAR KIRI + FORM STICKY KANAN -->
        <div v-else-if="pageDesign === '9'" class="opt9-grid">
          <section class="surface-box" style="padding: 20px">
            <div class="panel-top">
              <div><h2 style="margin: 0; font-size: 20px">Semua Tiket ({{ filteredEvents.length }})</h2></div>
              <input v-model="searchQuery" class="opt3-search" type="search" placeholder="Cari acara..." />
            </div>
            <div class="split-list">
              <article v-for="item in filteredEvents" :key="item.id" class="split-row">
                <div class="event-cell"><img :src="imageUrl(item.image, 120)" :alt="item.name" /><div><strong>{{ item.name }}</strong><span>{{ item.artist }} · {{ item.place }} · {{ item.price }}</span></div></div>
                <div class="row-btns"><span class="status-badge" :class="`is-${item.status}`">{{ item.statusLabel }}</span><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div>
              </article>
            </div>
          </section>
          <aside class="surface-box sticky-aside" style="padding: 22px">
            <div class="panel-top"><h2 style="margin: 0; font-size: 19px">{{ isEditing ? 'Edit Tiket' : 'Buat Tiket Baru' }}</h2><button v-if="isEditing" type="button" class="btn-mini" @click="resetForm">Batal</button></div>
            <form class="form-grid" @submit.prevent="handleSubmit">
              <label class="f-full"><span>Nama Acara</span><input v-model="form.name" type="text" required /></label>
              <label class="f-full"><span>Artis</span><input v-model="form.artist" type="text" required /></label>
              <label><span>Tanggal</span><input v-model="form.date" type="text" required /></label>
              <label><span>Kota</span><select v-model="form.place"><option v-for="c in cityOptions" :key="c" :value="c">{{ c }}</option></select></label>
              <label class="f-full"><span>Venue</span><input v-model="form.venue" type="text" required /></label>
              <label><span>Kategori</span><select v-model="form.category"><option v-for="c in categoryOptions" :key="c" :value="c">{{ c }}</option></select></label>
              <label><span>Harga (Rp)</span><input v-model.number="form.priceNum" type="number" min="0" step="5000" required /></label>
              <label><span>Status</span><select v-model="form.status"><option value="tersedia">Tersedia</option><option value="sisa_sedikit">Sisa Sedikit</option><option value="habis">Habis</option></select></label>
              <label><span>Label</span><input v-model="form.statusLabel" type="text" /></label>
              <label class="f-full"><span>Foto</span><select v-model="form.image"><option v-for="p in imagePresets" :key="p.value" :value="p.value">{{ p.label }}</option></select></label>
              <div class="f-full"><button type="submit" class="btn-solid" style="width: 100%; justify-content: center">{{ isEditing ? 'Simpan Perubahan' : 'Terbitkan' }}</button></div>
            </form>
          </aside>
        </div>

        <!-- OPSI 10: TAB GENRE + GRID -->
        <div v-else-if="pageDesign === '10'">
          <header class="opt1-head">
            <div><p class="eyebrow">KATEGORI MUSIK</p><h1>Tiket Berdasarkan Genre</h1></div>
            <div style="display: flex; gap: 10px"><button type="button" class="btn-ghost" @click="handleResetAll">Reset</button><button type="button" class="btn-solid" @click="openCreateEditor">+ Tambah</button></div>
          </header>
          <div class="genre-tab-row">
            <button v-for="cat in categoriesList" :key="cat" type="button" class="pill-filter" :class="{ active: categoryFilter === cat }" @click="categoryFilter = cat">{{ cat }}</button>
          </div>
          <div class="poster-grid">
            <article v-for="item in filteredEvents" :key="item.id" class="poster-card">
              <div class="poster-cover"><img :src="imageUrl(item.image, 600)" :alt="item.name" /><span class="status-badge poster-st" :class="`is-${item.status}`">{{ item.statusLabel }}</span></div>
              <div class="poster-info">
                <span class="poster-date">{{ item.category }} · {{ item.date }}</span><h3>{{ item.name }}</h3><p class="poster-art">{{ item.artist }}</p>
                <div class="poster-foot"><strong class="c-ok">{{ item.price }}</strong><div class="row-btns"><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div></div>
              </div>
            </article>
          </div>
        </div>

        <!-- OPSI 11: GRUP PER KOTA -->
        <div v-else-if="pageDesign === '11'">
          <header class="opt1-head" style="margin-bottom: 22px">
            <div><p class="eyebrow">WILAYAH KONSER</p><h1>Daftar Tiket Per Kota</h1></div>
            <div style="display: flex; gap: 10px"><input v-model="searchQuery" class="opt3-search" type="search" placeholder="Cari kota / konser..." /><button type="button" class="btn-solid" @click="openCreateEditor">+ Buat Tiket</button></div>
          </header>
          <div style="display: flex; flex-direction: column; gap: 22px">
            <section v-for="[city, cityItems] in groupedByCity" :key="city">
              <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px">
                <h2 style="margin: 0; font-size: 22px">{{ city }}</h2>
                <span class="tag-pill">{{ cityItems.length }} Acara</span>
              </div>
              <div class="two-col-cards">
                <article v-for="item in cityItems" :key="item.id" class="surface-box h-card">
                  <img :src="imageUrl(item.image, 260)" :alt="item.name" class="h-card-img" />
                  <div class="h-card-body">
                    <span class="status-badge" :class="`is-${item.status}`">{{ item.statusLabel }}</span>
                    <h3>{{ item.name }}</h3><p class="sub">{{ item.artist }} · {{ item.date }}</p>
                    <div class="poster-foot"><strong class="c-ok">{{ item.price }}</strong><div class="row-btns"><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div></div>
                  </div>
                </article>
              </div>
            </section>
          </div>
        </div>

        <!-- OPSI 12: MATRIX PADAT (TANPA GAMBAR) -->
        <div v-else-if="pageDesign === '12'">
          <div class="opt4-topbar">
            <div><h1 style="margin: 0; font-size: 26px">Matrix Tiket Padat</h1><span class="sub">Tanpa gambar agar semua acara terlihat sekaligus.</span></div>
            <div style="display: flex; gap: 8px"><input v-model="searchQuery" class="opt3-search" type="search" placeholder="Filter..." /><button type="button" class="btn-solid" @click="openCreateEditor">+ Baru</button></div>
          </div>
          <div class="matrix-grid">
            <article v-for="item in filteredEvents" :key="item.id" class="surface-box matrix-card">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px">
                <span class="tag-pill">{{ item.place }}</span>
                <span class="dot" :class="`is-${item.status}`" :title="item.statusLabel" />
              </div>
              <h3>{{ item.name }}</h3>
              <p class="sub">{{ item.artist }}</p>
              <p class="sub">{{ item.date }} · {{ item.category }}</p>
              <div class="poster-foot"><strong class="c-ok">{{ item.price }}</strong><div class="row-btns"><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div></div>
            </article>
          </div>
        </div>

        <!-- OPSI 13: MAGAZINE EDITORIAL -->
        <div v-else-if="pageDesign === '13'">
          <header class="opt1-head" style="margin-bottom: 20px">
            <div><p class="eyebrow">EDITORIAL ADMIN</p><h1>Majalah Jadwal Konser</h1></div>
            <button type="button" class="btn-solid" @click="openCreateEditor">+ Terbitkan Acara</button>
          </header>
          <div class="mag-grid">
            <article v-for="(item, idx) in filteredEvents" :key="item.id" class="surface-box mag-card" :class="{ 'is-lead': idx === 0 }">
              <img :src="imageUrl(item.image, idx === 0 ? 1000 : 500)" :alt="item.name" />
              <div class="mag-body">
                <span class="poster-date">{{ item.category }} · {{ item.date }} · {{ item.place }}</span>
                <h3>{{ item.name }}</h3>
                <p class="sub">{{ item.artist }} — {{ item.venue }}</p>
                <div class="poster-foot"><strong class="c-ok">{{ item.price }}</strong><div class="row-btns"><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div></div>
              </div>
            </article>
          </div>
        </div>

        <!-- OPSI 14: ACCORDION INLINE EDIT -->
        <div v-else-if="pageDesign === '14'">
          <header class="opt1-head" style="margin-bottom: 18px">
            <div><p class="eyebrow">INLINE EDITOR</p><h1>Klik Baris untuk Edit</h1></div>
            <div style="display: flex; gap: 8px"><input v-model="searchQuery" class="opt3-search" type="search" placeholder="Cari..." /><button type="button" class="btn-solid" @click="isModalOpen = true; resetForm()">+ Acara Baru</button></div>
          </header>
          <div style="display: flex; flex-direction: column; gap: 10px">
            <article v-for="item in filteredEvents" :key="item.id" class="surface-box" style="padding: 14px 18px">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap">
                <div class="event-cell"><img :src="imageUrl(item.image, 120)" :alt="item.name" /><div><strong>{{ item.name }}</strong><span>{{ item.artist }} · {{ item.date }} · {{ item.place }}</span></div></div>
                <div class="row-btns"><strong class="c-ok">{{ item.price }}</strong><button type="button" class="btn-mini" @click="startEdit(item)">{{ expandedId === item.id ? 'Tutup' : 'Edit Inline' }}</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div>
              </div>
              <form v-if="expandedId === item.id" class="form-grid" style="margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--line)" @submit.prevent="handleSubmit">
                <label><span>Nama Acara</span><input v-model="form.name" type="text" required /></label>
                <label><span>Artis</span><input v-model="form.artist" type="text" required /></label>
                <label><span>Tanggal</span><input v-model="form.date" type="text" required /></label>
                <label><span>Harga (Rp)</span><input v-model.number="form.priceNum" type="number" min="0" step="5000" required /></label>
                <label><span>Status</span><select v-model="form.status"><option value="tersedia">Tersedia</option><option value="sisa_sedikit">Sisa Sedikit</option><option value="habis">Habis</option></select></label>
                <label><span>Label Status</span><input v-model="form.statusLabel" type="text" /></label>
                <div class="f-full"><button type="submit" class="btn-solid">Simpan Baris Ini</button></div>
              </form>
            </article>
          </div>
        </div>

        <!-- OPSI 15: SEARCH-FIRST CENTER -->
        <div v-else-if="pageDesign === '15'" class="search-first-wrap">
          <div class="search-hero">
            <p class="eyebrow">PENCARIAN CEPAT ADMIN</p>
            <h1>Cari atau Tambah Tiket</h1>
            <div class="big-search-row">
              <input v-model="searchQuery" type="search" placeholder="Ketik nama konser, artis, kota, atau venue..." />
              <button type="button" class="btn-solid" @click="openCreateEditor">+ Baru</button>
            </div>
          </div>
          <div class="surface-box" style="padding: 8px 18px">
            <article v-for="item in filteredEvents" :key="item.id" class="split-row">
              <div><strong>{{ item.name }}</strong><span class="sub">{{ item.artist }} · {{ item.date }} · {{ item.place }}</span></div>
              <div class="row-btns"><span class="status-badge" :class="`is-${item.status}`">{{ item.statusLabel }}</span><strong class="c-ok">{{ item.price }}</strong><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div>
            </article>
          </div>
        </div>

        <!-- OPSI 16: TICKET STUB CARDS -->
        <div v-else-if="pageDesign === '16'">
          <header class="opt1-head" style="margin-bottom: 20px">
            <div><p class="eyebrow">TICKET STUB VIEW</p><h1>Kelola Tiket Gaya Pass Konser</h1></div>
            <button type="button" class="btn-solid" @click="openCreateEditor">+ Cetak Tiket Baru</button>
          </header>
          <div class="poster-grid">
            <article v-for="item in filteredEvents" :key="item.id" class="stub-card">
              <div class="stub-top">
                <div style="display: flex; justify-content: space-between; align-items: center"><span class="tag-pill">{{ item.category }}</span><span class="status-badge" :class="`is-${item.status}`">{{ item.statusLabel }}</span></div>
                <h3>{{ item.name }}</h3><p class="sub">{{ item.artist }}</p><p class="sub">{{ item.date }} · {{ item.venue }}</p>
              </div>
              <div class="stub-tear"><span class="tear-l" /><span class="tear-line" /><span class="tear-r" /></div>
              <div class="stub-bot">
                <strong class="c-ok">{{ item.price }}</strong>
                <div class="row-btns"><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div>
              </div>
            </article>
          </div>
        </div>

        <!-- OPSI 17: TABEL + SLIDE-OVER DRAWER -->
        <div v-else-if="pageDesign === '17'">
          <div class="opt4-topbar">
            <div><h1 style="margin: 0; font-size: 28px">Tabel &amp; Drawer Samping</h1><span class="sub">Klik Edit untuk membuka panel form dari kanan layar.</span></div>
            <div style="display: flex; gap: 8px"><input v-model="searchQuery" class="opt3-search" type="search" placeholder="Cari..." /><button type="button" class="btn-solid" @click="openCreateEditor">+ Buat Tiket</button></div>
          </div>
          <div class="surface-box">
            <div class="table-scroll">
              <table class="clean-table">
                <thead><tr><th>Acara</th><th>Tanggal</th><th>Kota</th><th>Harga</th><th>Status</th><th style="text-align: right">Aksi</th></tr></thead>
                <tbody>
                  <tr v-for="item in filteredEvents" :key="item.id">
                    <td><strong>{{ item.name }}</strong><span class="sub">{{ item.artist }}</span></td>
                    <td>{{ item.date }}</td><td>{{ item.place }}</td>
                    <td><strong class="c-ok">{{ item.price }}</strong></td>
                    <td><span class="status-badge" :class="`is-${item.status}`">{{ item.statusLabel }}</span></td>
                    <td><div class="row-btns"><button type="button" class="btn-mini" @click="startEdit(item)">Edit di Drawer</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- OPSI 18: FLOATING BOTTOM DOCK + FULL GRID -->
        <div v-else-if="pageDesign === '18'" style="padding-bottom: 70px">
          <div class="poster-grid">
            <article v-for="item in filteredEvents" :key="item.id" class="poster-card">
              <div class="poster-cover"><img :src="imageUrl(item.image, 560)" :alt="item.name" /><span class="status-badge poster-st" :class="`is-${item.status}`">{{ item.statusLabel }}</span></div>
              <div class="poster-info">
                <span class="poster-date">{{ item.date }} · {{ item.place }}</span><h3>{{ item.name }}</h3><p class="poster-art">{{ item.artist }}</p>
                <div class="poster-foot"><strong class="c-ok">{{ item.price }}</strong><div class="row-btns"><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div></div>
              </div>
            </article>
          </div>
          <div class="floating-dock">
            <input v-model="searchQuery" type="search" placeholder="Cari konser..." />
            <button type="button" class="btn-mini" @click="handleResetAll">Reset</button>
            <button type="button" class="btn-solid" @click="openCreateEditor">+ Buat Tiket</button>
          </div>
        </div>

        <!-- OPSI 19: BRUTALIST / HIGH-CONTRAST BORDERED -->
        <div v-else-if="pageDesign === '19'" class="brutal-wrap">
          <div class="brutal-head">
            <div><span class="eyebrow">CATALOG INDEX</span><h1>{{ stats.total }} EVENTS</h1></div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap"><input v-model="searchQuery" class="brutal-input" type="search" placeholder="FILTER..." /><button type="button" class="btn-solid" style="border-radius: 4px" @click="openCreateEditor">+ TAMBAH</button></div>
          </div>
          <div class="brutal-list">
            <article v-for="item in filteredEvents" :key="item.id" class="brutal-row">
              <strong>{{ item.name }}</strong>
              <span>{{ item.artist }}</span>
              <span>{{ item.date }} · {{ item.place }}</span>
              <strong class="c-ok">{{ item.price }}</strong>
              <div class="row-btns"><button type="button" class="btn-mini" style="border-radius: 4px" @click="startEdit(item)">EDIT</button><button type="button" class="btn-mini is-del" style="border-radius: 4px" @click="handleDelete(item)">DEL</button></div>
            </article>
          </div>
        </div>

        <!-- OPSI 20: BENTO DASHBOARD -->
        <div v-else class="bento-grid">
          <section class="surface-box bento-tile bento-stats">
            <p class="eyebrow">RINGKASAN</p>
            <div class="opt2-kpis" style="margin-top: 12px">
              <div class="opt2-kpi"><span>Total</span><strong>{{ stats.total }}</strong></div>
              <div class="opt2-kpi"><span>Tersedia</span><strong class="c-ok">{{ stats.available }}</strong></div>
              <div class="opt2-kpi"><span>Terbatas</span><strong class="c-low">{{ stats.low }}</strong></div>
              <div class="opt2-kpi"><span>Habis</span><strong class="c-out">{{ stats.soldOut }}</strong></div>
            </div>
          </section>
          <section v-if="spotlightEvent" class="surface-box bento-tile bento-spot">
            <p class="eyebrow">TERATAS</p>
            <h2 style="margin: 6px 0 4px">{{ spotlightEvent.name }}</h2>
            <p class="sub">{{ spotlightEvent.artist }} · {{ spotlightEvent.date }}</p>
            <strong class="c-ok" style="display: block; margin-top: 10px">{{ spotlightEvent.price }}</strong>
          </section>
          <section class="surface-box bento-tile bento-form">
            <div class="panel-top"><h3 style="margin: 0">{{ isEditing ? 'Edit Cepat' : 'Tambah Cepat' }}</h3><button v-if="isEditing" type="button" class="btn-mini" @click="resetForm">Batal</button></div>
            <form class="form-grid" @submit.prevent="handleSubmit">
              <label class="f-full"><span>Nama Acara</span><input v-model="form.name" type="text" required /></label>
              <label><span>Artis</span><input v-model="form.artist" type="text" required /></label>
              <label><span>Tanggal</span><input v-model="form.date" type="text" required /></label>
              <label><span>Kota</span><select v-model="form.place"><option v-for="c in cityOptions" :key="c" :value="c">{{ c }}</option></select></label>
              <label><span>Harga (Rp)</span><input v-model.number="form.priceNum" type="number" min="0" step="5000" required /></label>
              <label class="f-full"><span>Venue</span><input v-model="form.venue" type="text" required /></label>
              <div class="f-full"><button type="submit" class="btn-solid" style="width: 100%; justify-content: center">{{ isEditing ? 'Simpan' : 'Terbitkan' }}</button></div>
            </form>
          </section>
          <section class="surface-box bento-tile bento-list">
            <div class="panel-top"><h3 style="margin: 0">Daftar Acara ({{ filteredEvents.length }})</h3><input v-model="searchQuery" class="opt3-search" type="search" placeholder="Cari..." /></div>
            <div class="split-list" style="max-height: 360px; overflow-y: auto">
              <article v-for="item in filteredEvents" :key="item.id" class="split-row">
                <div><strong>{{ item.name }}</strong><span class="sub">{{ item.artist }} · {{ item.price }}</span></div>
                <div class="row-btns"><button type="button" class="btn-mini" @click="startEdit(item)">Edit</button><button type="button" class="btn-mini is-del" @click="handleDelete(item)">Hapus</button></div>
              </article>
            </div>
          </section>
        </div>

        <!-- MODAL FORM -->
        <div v-if="isModalOpen" class="modal-backdrop" @click.self="isModalOpen = false">
          <div class="modal-card">
            <div class="panel-top">
              <h2 style="margin: 0; font-size: 20px">{{ isEditing ? 'Edit Tiket Acara' : 'Buat Tiket Baru' }}</h2>
              <button type="button" class="btn-mini" @click="isModalOpen = false">Tutup</button>
            </div>
            <form class="form-grid" @submit.prevent="handleSubmit">
              <label class="f-full"><span>Nama Acara</span><input v-model="form.name" type="text" required /></label>
              <label class="f-full"><span>Artis / Penampil</span><input v-model="form.artist" type="text" required /></label>
              <label><span>Tanggal</span><input v-model="form.date" type="text" placeholder="14 Des 2026" required /></label>
              <label><span>Hari</span><select v-model="form.day"><option value="SEN">SEN</option><option value="SEL">SEL</option><option value="RAB">RAB</option><option value="KAM">KAM</option><option value="JUM">JUM</option><option value="SAB">SAB</option><option value="MIN">MIN</option></select></label>
              <label><span>Kota</span><select v-model="form.place"><option v-for="c in cityOptions" :key="c" :value="c">{{ c }}</option></select></label>
              <label><span>Kategori</span><select v-model="form.category"><option v-for="c in categoryOptions" :key="c" :value="c">{{ c }}</option></select></label>
              <label class="f-full"><span>Venue</span><input v-model="form.venue" type="text" required /></label>
              <label><span>Harga (Rp)</span><input v-model.number="form.priceNum" type="number" min="0" step="5000" required /></label>
              <label><span>Status</span><select v-model="form.status"><option value="tersedia">Tersedia</option><option value="sisa_sedikit">Sisa Sedikit</option><option value="habis">Habis</option></select></label>
              <label class="f-full"><span>Label Status</span><input v-model="form.statusLabel" type="text" /></label>
              <label class="f-full"><span>Foto Acara</span><select v-model="form.image"><option v-for="p in imagePresets" :key="p.value" :value="p.value">{{ p.label }}</option></select></label>
              <div class="f-full" style="display: flex; gap: 10px; justify-content: flex-end; margin-top: 6px">
                <button type="button" class="btn-ghost" @click="isModalOpen = false">Batal</button>
                <button type="submit" class="btn-solid">{{ isEditing ? 'Simpan Perubahan' : 'Terbitkan Tiket' }}</button>
              </div>
            </form>
          </div>
        </div>

        <!-- SLIDE-OVER DRAWER -->
        <div v-if="isDrawerOpen" class="drawer-backdrop" @click.self="isDrawerOpen = false">
          <aside class="drawer-panel">
            <div class="panel-top"><h2 style="margin: 0; font-size: 20px">{{ isEditing ? 'Edit Tiket' : 'Tiket Baru' }}</h2><button type="button" class="btn-mini" @click="isDrawerOpen = false">Tutup</button></div>
            <form class="form-grid" @submit.prevent="handleSubmit">
              <label class="f-full"><span>Nama Acara</span><input v-model="form.name" type="text" required /></label>
              <label class="f-full"><span>Artis</span><input v-model="form.artist" type="text" required /></label>
              <label><span>Tanggal</span><input v-model="form.date" type="text" required /></label>
              <label><span>Kota</span><select v-model="form.place"><option v-for="c in cityOptions" :key="c" :value="c">{{ c }}</option></select></label>
              <label class="f-full"><span>Venue</span><input v-model="form.venue" type="text" required /></label>
              <label><span>Kategori</span><select v-model="form.category"><option v-for="c in categoryOptions" :key="c" :value="c">{{ c }}</option></select></label>
              <label><span>Harga (Rp)</span><input v-model.number="form.priceNum" type="number" min="0" step="5000" required /></label>
              <label><span>Status</span><select v-model="form.status"><option value="tersedia">Tersedia</option><option value="sisa_sedikit">Sisa Sedikit</option><option value="habis">Habis</option></select></label>
              <label><span>Label Status</span><input v-model="form.statusLabel" type="text" /></label>
              <label class="f-full"><span>Foto</span><select v-model="form.image"><option v-for="p in imagePresets" :key="p.value" :value="p.value">{{ p.label }}</option></select></label>
              <div class="f-full" style="margin-top: 8px"><button type="submit" class="btn-solid" style="width: 100%; justify-content: center">{{ isEditing ? 'Simpan Perubahan' : 'Terbitkan Tiket' }}</button></div>
            </form>
          </aside>
        </div>
      </template>
    </main>
  </div>
</template>

<style scoped>
.admin-page-wrap { width: min(1240px, calc(100% - 48px)); margin: 0 auto; padding: 20px 0 88px; }
.guard-box { max-width: 520px; margin: 48px auto; padding: 28px; border-radius: 20px; border: 1px solid var(--line); background: color-mix(in srgb, var(--surface) 88%, transparent); }
.guard-box h1 { margin: 8px 0; font-size: 30px; }
.guard-box p { margin: 0 0 18px; color: var(--muted); font-size: 14px; }

/* Tester Bar */
.design-tester-bar { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px; margin-bottom: 22px; border-radius: 14px; border: 1px dashed color-mix(in srgb, var(--accent) 40%, var(--line)); background: color-mix(in srgb, var(--accent) 6%, transparent); }
.tester-top-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.tester-title { font-size: 11px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--accent); }
.tester-select { padding: 6px 12px; border-radius: 999px; border: 1px solid var(--accent); background: var(--page); color: var(--ink); font-size: 12px; font-weight: 600; }
.tester-tabs { display: flex; gap: 6px; flex-wrap: wrap; }
.tester-tab { padding: 4px 10px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--muted); font-size: 11px; font-weight: 600; cursor: pointer; }
.tester-tab.active { border-color: var(--accent); background: var(--accent); color: var(--accent-ink); }
.toast-msg { margin: 0 0 16px; padding: 10px 14px; border-radius: 12px; border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent); background: color-mix(in srgb, var(--accent) 12%, transparent); color: var(--accent); font-size: 13px; font-weight: 600; }

/* Shared */
.btn-solid { display: inline-flex; align-items: center; gap: 6px; padding: 10px 18px; border-radius: 999px; border: 0; background: var(--accent); color: var(--accent-ink); font-size: 13px; font-weight: 700; cursor: pointer; text-decoration: none; }
.btn-ghost { display: inline-flex; align-items: center; gap: 6px; padding: 9px 16px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--ink); font-size: 13px; font-weight: 600; cursor: pointer; text-decoration: none; }
.btn-ghost:hover { border-color: var(--accent); color: var(--accent); }
.btn-mini { padding: 5px 11px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--ink); font-size: 12px; font-weight: 600; cursor: pointer; }
.btn-mini:hover { border-color: var(--accent); color: var(--accent); }
.btn-mini.is-del { color: #fca5a5; border-color: color-mix(in srgb, #ef4444 35%, transparent); }
.surface-box { border-radius: 18px; border: 1px solid var(--line); background: color-mix(in srgb, var(--surface) 88%, transparent); overflow: hidden; }
.c-ok { color: var(--accent); }
.c-low { color: #fbbf24; }
.c-out { color: #fca5a5; }
.sub { display: block; font-size: 12px; color: var(--muted); }
.tag-pill { display: inline-block; padding: 3px 10px; border-radius: 999px; border: 1px solid var(--line); font-size: 11px; font-weight: 600; }
.status-badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; }
.status-badge.is-tersedia { background: color-mix(in srgb, var(--accent) 16%, transparent); color: var(--accent); }
.status-badge.is-sisa_sedikit { background: color-mix(in srgb, #f59e0b 18%, transparent); color: #fbbf24; }
.status-badge.is-habis { background: color-mix(in srgb, #ef4444 16%, transparent); color: #fca5a5; }
.event-cell { display: flex; align-items: center; gap: 12px; }
.event-cell img { width: 42px; height: 42px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
.event-cell strong { display: block; font-size: 14px; }
.event-cell span { display: block; font-size: 12px; color: var(--muted); }
.row-btns { display: flex; justify-content: flex-end; align-items: center; gap: 6px; }
.panel-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 16px; }
.panel-top h3 { margin: 0; font-size: 18px; }
.dot { width: 8px; height: 8px; border-radius: 999px; flex-shrink: 0; }
.dot.is-tersedia { background: var(--accent); }
.dot.is-sisa_sedikit { background: #f59e0b; }
.dot.is-habis { background: #ef4444; }

/* Opsi 1 */
.opt1-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; padding-bottom: 20px; border-bottom: 1px solid var(--line); }
.opt1-head h1 { margin: 6px 0 8px; font-size: clamp(30px, 4vw, 44px); line-height: 1; }
.opt1-stats { display: flex; gap: 10px; flex-wrap: wrap; font-size: 13px; color: var(--muted); }
.opt1-strip { display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap; padding: 14px 0 20px; }
.opt1-search { flex: 1 1 240px; max-width: 340px; padding: 8px 0; border: 0; border-bottom: 1px solid var(--line); background: transparent; color: var(--ink); font-size: 13px; outline: none; }
.opt1-search:focus { border-bottom-color: var(--accent); }
.opt1-filters { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.opt1-tab { padding: 6px 10px; border: 0; border-bottom: 2px solid transparent; background: transparent; color: var(--muted); font-size: 13px; font-weight: 600; cursor: pointer; }
.opt1-tab.active { color: var(--accent); border-bottom-color: var(--accent); }
.table-scroll { overflow-x: auto; }
.clean-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.clean-table th { text-align: left; padding: 13px 16px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); border-bottom: 1px solid var(--line); }
.clean-table td { padding: 13px 16px; border-bottom: 1px solid color-mix(in srgb, var(--line) 60%, transparent); }
.clean-table tbody tr:last-child td { border-bottom: 0; }

/* Opsi 2 & Grid */
.opt2-hero { border-radius: 22px; border: 1px solid var(--line); padding: 26px; margin-bottom: 18px; background: radial-gradient(circle at 90% 10%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 48%), color-mix(in srgb, var(--surface) 88%, transparent); }
.opt2-hero-top { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
.opt2-hero h1 { margin: 8px 0 6px; font-size: clamp(28px, 3.8vw, 40px); line-height: 1.05; }
.muted-lead { margin: 0; font-size: 14px; color: var(--muted); }
.opt2-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 20px; }
.opt2-kpi { padding: 12px 14px; border-radius: 14px; border: 1px solid var(--line); background: color-mix(in srgb, var(--page) 65%, transparent); }
.opt2-kpi span { display: block; font-size: 12px; color: var(--muted); }
.opt2-kpi strong { display: block; margin-top: 2px; font-size: 20px; }
.opt2-bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 18px; }
.opt2-search { flex: 1 1 260px; max-width: 360px; padding: 10px 14px; border-radius: 999px; border: 1px solid var(--line); background: color-mix(in srgb, var(--surface) 80%, transparent); color: var(--ink); font-size: 13px; }
.pill-filter { padding: 7px 14px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--muted); font-size: 12px; font-weight: 600; cursor: pointer; }
.pill-filter.active { border-color: var(--accent); color: var(--accent); background: color-mix(in srgb, var(--accent) 12%, transparent); }
.poster-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(265px, 1fr)); gap: 16px; }
.poster-card { border-radius: 18px; border: 1px solid var(--line); background: color-mix(in srgb, var(--surface) 88%, transparent); overflow: hidden; display: flex; flex-direction: column; }
.poster-cover { position: relative; height: 148px; }
.poster-cover img { width: 100%; height: 100%; object-fit: cover; }
.poster-cat { position: absolute; top: 10px; left: 10px; background: color-mix(in srgb, var(--page) 80%, transparent); backdrop-filter: blur(8px); }
.poster-st { position: absolute; top: 10px; right: 10px; backdrop-filter: blur(8px); }
.poster-info { padding: 15px; display: flex; flex-direction: column; flex: 1; }
.poster-date { font-size: 11px; font-weight: 700; color: var(--accent); text-transform: uppercase; }
.poster-info h3 { margin: 5px 0 2px; font-size: 17px; }
.poster-art { margin: 0 0 2px; font-size: 13px; font-weight: 600; }
.poster-foot { margin-top: auto; padding-top: 12px; display: flex; justify-content: space-between; align-items: center; }

/* Opsi 3, 4, 9 */
.opt3-layout { display: grid; grid-template-columns: 270px 1fr; gap: 20px; align-items: start; }
.opt3-sidebar { padding: 20px; position: sticky; top: 88px; }
.opt3-sidebar h2 { margin: 6px 0 2px; font-size: 24px; }
.opt3-stat-list { display: flex; flex-direction: column; gap: 6px; margin-bottom: 18px; }
.opt3-nav-btn { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; border-radius: 12px; border: 1px solid transparent; background: color-mix(in srgb, var(--page) 55%, transparent); color: var(--ink); font-size: 13px; cursor: pointer; }
.opt3-nav-btn.active { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 12%, transparent); }
.opt3-side-actions { display: flex; flex-direction: column; gap: 8px; }
.opt3-main { display: flex; flex-direction: column; gap: 18px; }
.opt3-search { padding: 7px 12px; border-radius: 999px; border: 1px solid var(--line); background: color-mix(in srgb, var(--page) 70%, transparent); color: var(--ink); font-size: 12px; }
.split-list { display: flex; flex-direction: column; }
.split-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 11px 0; border-bottom: 1px solid color-mix(in srgb, var(--line) 60%, transparent); }
.split-row:last-child { border-bottom: 0; }
.opt4-topbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
.opt4-grid { display: grid; grid-template-columns: 320px 1fr; gap: 18px; align-items: start; }
.opt4-rail { padding-bottom: 8px; }
.opt4-search { width: 100%; padding: 9px 12px; border-radius: 10px; border: 1px solid var(--line); background: color-mix(in srgb, var(--page) 75%, transparent); color: var(--ink); font-size: 13px; }
.opt4-list { display: flex; flex-direction: column; gap: 4px; padding: 0 10px 8px; max-height: 540px; overflow-y: auto; }
.opt4-item { width: 100%; text-align: left; padding: 10px 12px; border-radius: 12px; border: 1px solid transparent; background: transparent; color: var(--ink); display: flex; justify-content: space-between; align-items: center; gap: 8px; cursor: pointer; }
.opt4-item.active { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 12%, transparent); }
.opt4-item strong { display: block; font-size: 13px; }
.opt4-item span { display: block; font-size: 12px; color: var(--muted); }
.live-preview { display: flex; align-items: center; gap: 14px; padding: 12px; border-radius: 14px; border: 1px dashed var(--line); background: color-mix(in srgb, var(--page) 65%, transparent); }
.live-preview img { width: 72px; height: 72px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
.live-preview h3 { margin: 4px 0 2px; font-size: 17px; }
.opt9-grid { display: grid; grid-template-columns: 1fr 370px; gap: 20px; align-items: start; }
.sticky-aside { position: sticky; top: 88px; }

/* Opsi 5-8 */
.kanban-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; align-items: start; }
.kanban-col { padding: 14px; }
.kanban-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.kanban-items { display: flex; flex-direction: column; gap: 10px; }
.kanban-card { padding: 14px; border-radius: 14px; border: 1px solid var(--line); background: color-mix(in srgb, var(--page) 70%, transparent); }
.kanban-card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.kanban-card h4 { margin: 0 0 4px; font-size: 16px; }
.kanban-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; padding-top: 8px; border-top: 1px solid color-mix(in srgb, var(--line) 55%, transparent); }
.timeline-list { display: flex; flex-direction: column; gap: 12px; margin-top: 20px; }
.timeline-row { display: grid; grid-template-columns: 120px 1fr; gap: 14px; align-items: center; }
.timeline-date-box { text-align: right; padding-right: 12px; border-right: 2px solid var(--accent); }
.t-day { display: block; font-size: 11px; font-weight: 800; color: var(--accent); letter-spacing: 0.08em; }
.t-date { font-size: 13px; }
.timeline-card { padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.spotlight-banner { position: relative; min-height: 210px; display: flex; align-items: flex-end; margin-bottom: 14px; }
.spotlight-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.spotlight-scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgba(6, 10, 18, 0.92), rgba(6, 10, 18, 0.35)); }
.spotlight-content { position: relative; width: 100%; padding: 24px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
.spotlight-content h2 { margin: 8px 0 4px; font-size: 28px; }
.spotlight-content p { margin: 0; font-size: 13px; color: var(--muted); }
.two-col-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 14px; }
.h-card { display: flex; gap: 14px; padding: 12px; }
.h-card-img { width: 100px; height: 110px; border-radius: 12px; object-fit: cover; flex-shrink: 0; }
.h-card-body { flex: 1; display: flex; flex-direction: column; }
.h-card-body h3 { margin: 6px 0 2px; font-size: 17px; }
.ultra-wrap { max-width: 920px; margin: 0 auto; }
.ultra-head { display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap; padding-bottom: 14px; border-bottom: 1px solid var(--line); }
.ultra-head h1 { margin: 0; font-size: 24px; }
.ultra-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.ultra-rows { display: flex; flex-direction: column; }
.ultra-row { display: grid; grid-template-columns: 1.5fr 1fr auto; gap: 12px; align-items: center; padding: 12px 6px; border-bottom: 1px solid color-mix(in srgb, var(--line) 55%, transparent); }
.ultra-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.ultra-right { display: flex; align-items: center; gap: 8px; }

/* Opsi 10-20 */
.genre-tab-row { display: flex; gap: 8px; flex-wrap: wrap; padding: 16px 0 20px; }
.matrix-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
.matrix-card { padding: 14px; display: flex; flex-direction: column; }
.matrix-card h3 { margin: 10px 0 4px; font-size: 16px; }
.mag-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 16px; }
.mag-card { display: flex; flex-direction: column; }
.mag-card img { width: 100%; height: 155px; object-fit: cover; }
.mag-card.is-lead { grid-column: 1 / -1; flex-direction: row; }
.mag-card.is-lead img { width: 45%; height: auto; min-height: 220px; }
.mag-body { padding: 18px; flex: 1; display: flex; flex-direction: column; }
.mag-body h3 { margin: 6px 0 4px; font-size: 20px; }
.search-first-wrap { max-width: 860px; margin: 0 auto; }
.search-hero { text-align: center; padding: 16px 0 24px; }
.search-hero h1 { margin: 8px 0 16px; font-size: 34px; }
.big-search-row { display: flex; gap: 10px; max-width: 620px; margin: 0 auto; }
.big-search-row input { flex: 1; padding: 12px 16px; border-radius: 999px; border: 1px solid var(--line); background: color-mix(in srgb, var(--surface) 90%, transparent); color: var(--ink); font-size: 14px; }
.stub-card { border-radius: 18px; border: 1px solid var(--line); background: color-mix(in srgb, var(--surface) 90%, transparent); overflow: hidden; }
.stub-top { padding: 16px 18px 10px; }
.stub-top h3 { margin: 8px 0 2px; font-size: 18px; }
.stub-tear { position: relative; display: flex; align-items: center; height: 16px; }
.tear-line { width: 100%; border-top: 1px dashed var(--line); }
.tear-l, .tear-r { position: absolute; width: 14px; height: 14px; border-radius: 999px; background: var(--page); border: 1px solid var(--line); }
.tear-l { left: -8px; }
.tear-r { right: -8px; }
.stub-bot { padding: 10px 18px 16px; display: flex; justify-content: space-between; align-items: center; }
.floating-dock { position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 999px; border: 1px solid var(--line); background: color-mix(in srgb, var(--page) 90%, transparent); backdrop-filter: blur(12px); z-index: 40; width: min(560px, calc(100% - 32px)); }
.floating-dock input { flex: 1; background: transparent; border: 0; color: var(--ink); font-size: 13px; outline: none; }
.brutal-wrap { border: 2px solid var(--ink); padding: 20px; }
.brutal-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 14px; flex-wrap: wrap; padding-bottom: 16px; border-bottom: 2px solid var(--ink); }
.brutal-head h1 { margin: 4px 0 0; font-size: 36px; }
.brutal-input { padding: 8px 12px; border: 2px solid var(--ink); background: transparent; color: var(--ink); font-size: 13px; }
.brutal-row { display: grid; grid-template-columns: 1.4fr 1fr 1fr auto auto; gap: 12px; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 13px; }
.bento-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 16px; }
.bento-tile { padding: 20px; }
.bento-form { grid-row: span 2; }

/* Form, Modal & Drawer */
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.form-grid label { display: flex; flex-direction: column; gap: 5px; font-size: 12px; color: var(--muted); }
.form-grid label.f-full { grid-column: 1 / -1; }
.form-grid input, .form-grid select { width: 100%; padding: 9px 12px; border-radius: 10px; border: 1px solid var(--line); background: color-mix(in srgb, var(--page) 78%, transparent); color: var(--ink); font-size: 13px; }
.modal-backdrop { position: fixed; inset: 0; background: rgba(5, 8, 16, 0.75); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 60; }
.modal-card { width: min(540px, 100%); max-height: 90vh; overflow-y: auto; border-radius: 20px; border: 1px solid var(--line); background: var(--surface); padding: 22px; }
.drawer-backdrop { position: fixed; inset: 0; background: rgba(5, 8, 16, 0.65); backdrop-filter: blur(4px); display: flex; justify-content: flex-end; z-index: 60; }
.drawer-panel { width: min(440px, 100%); height: 100%; overflow-y: auto; background: var(--surface); border-left: 1px solid var(--line); padding: 24px; }

@media (max-width: 960px) {
  .opt3-layout, .opt4-grid, .opt9-grid, .kanban-grid, .bento-grid { grid-template-columns: 1fr; }
  .opt3-sidebar, .sticky-aside { position: static; }
  .opt2-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mag-card.is-lead { flex-direction: column; }
  .mag-card.is-lead img { width: 100%; }
}

@media (max-width: 640px) {
  .admin-page-wrap { width: calc(100% - 32px); }
  .form-grid, .timeline-row, .ultra-row, .two-col-cards, .brutal-row { grid-template-columns: 1fr; }
  .timeline-date-box { text-align: left; border-right: 0; border-left: 2px solid var(--accent); padding-left: 10px; }
  .split-row { flex-direction: column; align-items: flex-start; }
}
</style>
