<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { categoriesList, citiesList, sortOptions } from '~/data/events'
import { useEventsStore } from '~/composables/useEventsStore'

const router = useRouter()
const { events, initEvents } = useEventsStore()

onMounted(() => {
  initEvents()
})

// =========================================================================
// STATE AKORDEON PANEL KIRI
// =========================================================================
const railSections = ref({
  status: true,
  city: true,
  sort: true,
})
const mobileFilterOpen = ref(false)

// =========================================================================
// FILTER, PENCARIAN & URUTAN
// =========================================================================
const searchText = ref('')
const selectedCategory = ref('Semua')
const selectedCity = ref('Semua Kota')
const selectedStatus = ref('all') // 'all' | 'tersedia' | 'sisa_sedikit'
const selectedSort = ref('soonest')

// Load More State (Opsi 1)
const pageSize = 6
const visibleCount = ref(6)

// Reset batas tayang ketika filter / pencarian berubah
watch([searchText, selectedCategory, selectedCity, selectedStatus, selectedSort], () => {
  visibleCount.value = pageSize
})

// Filter data utama
const filteredEvents = computed(() => {
  return events.value.filter((event) => {
    // Search filter
    const query = searchText.value.toLowerCase().trim()
    const matchesSearch = !query || `${event.name} ${event.artist} ${event.place} ${event.venue}`.toLowerCase().includes(query)

    // Category filter
    const matchesCategory = selectedCategory.value === 'Semua' || event.category === selectedCategory.value

    // City filter
    const matchesCity = selectedCity.value === 'Semua Kota' || event.place === selectedCity.value

    // Status filter
    const matchesStatus = selectedStatus.value === 'all' || event.status === selectedStatus.value

    return matchesSearch && matchesCategory && matchesCity && matchesStatus
  }).sort((a, b) => {
    if (selectedSort.value === 'soonest') return a.id - b.id
    if (selectedSort.value === 'popular') return b.popularity - a.popularity
    if (selectedSort.value === 'price_asc') return a.priceNum - b.priceNum
    if (selectedSort.value === 'price_desc') return b.priceNum - a.priceNum
    return 0
  })
})

// Hitung jumlah konser per genre (mengikuti filter aktif selain genre)
const genreCounts = computed(() => {
  const query = searchText.value.toLowerCase().trim()
  const baseFiltered = events.value.filter((event) => {
    const matchesSearch = !query || `${event.name} ${event.artist} ${event.place} ${event.venue}`.toLowerCase().includes(query)
    const matchesCity = selectedCity.value === 'Semua Kota' || event.place === selectedCity.value
    const matchesStatus = selectedStatus.value === 'all' || event.status === selectedStatus.value
    return matchesSearch && matchesCity && matchesStatus
  })

  const counts = { Semua: baseFiltered.length }
  for (const cat of categoriesList) {
    if (cat !== 'Semua') {
      counts[cat] = baseFiltered.filter(e => e.category === cat).length
    }
  }
  return counts
})

// Opsi 1: Load More computed & interaksi
const loadMoreEvents = computed(() => {
  return filteredEvents.value.slice(0, visibleCount.value)
})

const hasMoreToLoad = computed(() => {
  return visibleCount.value < filteredEvents.value.length
})

const activeExtraFilterCount = computed(() => {
  let count = 0
  if (selectedCity.value !== 'Semua Kota') count += 1
  if (selectedStatus.value !== 'all') count += 1
  if (selectedSort.value !== 'soonest') count += 1
  return count
})

function loadMore() {
  visibleCount.value += pageSize
}

function resetFilters() {
  searchText.value = ''
  selectedCategory.value = 'Semua'
  selectedCity.value = 'Semua Kota'
  selectedStatus.value = 'all'
  selectedSort.value = 'soonest'
}

function imageUrl(image, width = 900) {
  return `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=82`
}

function goToDetail(event) {
  router.push(`/tiket/${event.id}`)
}
</script>

<template>
  <div
    class="site mood-cyber palette-midnight heading-condensed body-rounded cards-wide card-look-split card-border-shadow header-glass photos-dramatic spacing-regular buttons-pill decor-glow page-katalog layout-editorial filter-style-center-rail-clean-accordion"
  >
    <!-- Header Navigasi -->
    <SiteHeader active="tiket" />

    <main>
      <!-- Breadcrumb Navigasi -->
      <nav class="detail-breadcrumb-shell" aria-label="Breadcrumb">
        <ol class="detail-breadcrumb">
          <li><NuxtLink to="/">Beranda</NuxtLink></li>
          <li class="separator">/</li>
          <li class="current">Jelajah Tiket</li>
        </ol>
      </nav>

      <!-- Masthead Halaman Jelajah Tiket -->
      <section class="katalog-hero">
        <div class="katalog-hero-main">
          <p class="katalog-kicker">JADWAL &amp; TIKET KONSER</p>
          <h1>Jelajah Tiket</h1>
          <p class="katalog-hero-desc">
            Pilih panggung, cek ketersediaan kategori, dan amankan tiketmu sebelum habis.
          </p>
        </div>
        <div class="katalog-hero-aside">
          <div class="katalog-hero-controls">
            <div class="katalog-stats" aria-label="Ringkasan katalog">
              <span><strong>{{ events.length }}</strong> Acara</span>
              <span class="katalog-stats-sep" aria-hidden="true">/</span>
              <span><strong>{{ citiesList.length - 1 }}</strong> Kota</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Section Kontrol Filter & Daftar Tiket -->
      <section id="daftar-tiket" class="katalog-content">
        <div class="katalog-shell">
          <!-- Bilah Pencarian & Filter Terpadu -->
          <div class="filter-toolbar">
            <div class="filter-bar-main">
              <label class="filter-search-field">
                <svg class="filter-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.6" />
                  <path d="M13.5 13.5L17 17" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                </svg>
                <input
                  v-model="searchText"
                  type="text"
                  placeholder="Cari musisi, konser, atau venue..."
                  aria-label="Pencarian konser"
                />
                <button
                  v-if="searchText"
                  type="button"
                  class="clear-search"
                  aria-label="Hapus pencarian"
                  @click="searchText = ''"
                >
                  ×
                </button>
              </label>

              <!-- Panel Filter Kiri (Akordeon Lipat) -->
              <div class="rail-custom-controls" :class="{ 'mobile-open': mobileFilterOpen }">
                <!-- Status Tiket -->
                <div class="rail-section">
                  <button
                    type="button"
                    class="rail-section-toggle"
                    @click="railSections.status = !railSections.status"
                  >
                    <span>Status Tiket</span>
                    <span>{{ railSections.status ? '−' : '+' }}</span>
                  </button>
                  <div v-show="railSections.status" class="rail-status-list">
                    <button
                      type="button"
                      class="rail-option-btn"
                      :class="{ active: selectedStatus === 'all' }"
                      @click="selectedStatus = 'all'"
                    >
                      <span class="rail-dot all" />
                      <span>Semua Status</span>
                    </button>
                    <button
                      type="button"
                      class="rail-option-btn"
                      :class="{ active: selectedStatus === 'tersedia' }"
                      @click="selectedStatus = 'tersedia'"
                    >
                      <span class="rail-dot available" />
                      <span>Tersedia</span>
                    </button>
                    <button
                      type="button"
                      class="rail-option-btn"
                      :class="{ active: selectedStatus === 'sisa_sedikit' }"
                      @click="selectedStatus = 'sisa_sedikit'"
                    >
                      <span class="rail-dot low" />
                      <span>Hampir Habis</span>
                    </button>
                  </div>
                </div>

                <!-- Kota -->
                <div class="rail-section rail-city-section">
                  <button
                    type="button"
                    class="rail-section-toggle"
                    @click="railSections.city = !railSections.city"
                  >
                    <span>Kota</span>
                    <span>{{ railSections.city ? '−' : '+' }}</span>
                  </button>
                  <div v-show="railSections.city" class="rail-city-grid">
                    <button
                      v-for="city in citiesList"
                      :key="city"
                      type="button"
                      class="rail-city-btn"
                      :class="{ active: selectedCity === city }"
                      @click="selectedCity = city"
                    >
                      {{ city === 'Semua Kota' ? 'Semua' : city }}
                    </button>
                  </div>
                </div>

                <!-- Urutkan -->
                <div class="rail-section rail-sort-section">
                  <button
                    type="button"
                    class="rail-section-toggle"
                    @click="railSections.sort = !railSections.sort"
                  >
                    <span>Urutkan</span>
                    <span>{{ railSections.sort ? '−' : '+' }}</span>
                  </button>
                  <div v-show="railSections.sort" class="rail-sort-list">
                    <button
                      v-for="sort in sortOptions"
                      :key="sort.id"
                      type="button"
                      class="rail-option-btn"
                      :class="{ active: selectedSort === sort.id }"
                      @click="selectedSort = sort.id"
                    >
                      <span>{{ sort.label }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="filter-bar-sub">
              <div class="genre-tabs" role="tablist" aria-label="Filter genre">
                <button
                  v-for="cat in categoriesList"
                  :key="cat"
                  type="button"
                  role="tab"
                  :aria-selected="selectedCategory === cat"
                  class="genre-tab"
                  :class="{ active: selectedCategory === cat }"
                  @click="selectedCategory = cat"
                >
                  <span class="genre-tab-name">{{ cat }}</span>
                  <span class="genre-tab-count">{{ String(genreCounts[cat] ?? 0).padStart(2, '0') }}</span>
                </button>
              </div>

              <div class="filter-bar-meta">
                <div class="filter-meta-info">
                  <span class="result-count">
                    <strong>{{ filteredEvents.length }}</strong> konser
                  </span>
                  <button
                    v-if="selectedCategory !== 'Semua' || selectedCity !== 'Semua Kota' || searchText || selectedStatus !== 'all' || selectedSort !== 'soonest'"
                    type="button"
                    class="btn-reset-link"
                    @click="resetFilters"
                  >
                    Reset filter
                  </button>
                </div>
                <button
                  type="button"
                  class="mobile-filter-toggle"
                  :class="{ active: mobileFilterOpen || activeExtraFilterCount > 0 }"
                  :aria-expanded="mobileFilterOpen"
                  @click="mobileFilterOpen = !mobileFilterOpen"
                >
                  <span>Filter</span>
                  <span v-if="activeExtraFilterCount > 0" class="mobile-filter-badge">{{ activeExtraFilterCount }}</span>
                  <span aria-hidden="true">{{ mobileFilterOpen ? '▴' : '▾' }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Empty State jika pencarian tidak ditemukan -->
          <div v-if="filteredEvents.length === 0" class="empty-state-katalog">
            <span class="empty-icon">🎸</span>
            <h3>Tidak ada konser yang cocok</h3>
            <p>Coba gunakan kata kunci lain atau reset filter untuk melihat semua konser.</p>
            <button type="button" class="btn-reset-filter" @click="resetFilters">Lihat Semua Konser</button>
          </div>

          <!-- Opsi 1: Muat Lebih Banyak (Load More Grid) -->
          <div v-else>
            <div class="event-grid">
              <article
                v-for="event in loadMoreEvents"
                :key="event.id"
                class="event-card"
                :class="{ 'card-sold-out': event.status === 'habis' }"
                style="cursor: pointer;"
                @click="goToDetail(event)"
              >
                <div class="event-image-wrap">
                  <img :src="imageUrl(event.image, 800)" :alt="event.name" class="event-image" loading="lazy" />
                  <span class="status-pill" :class="`status-${event.status}`">{{ event.statusLabel }}</span>
                  <div class="event-date">
                    <strong>{{ event.day }}</strong>
                    <span>{{ event.date }}</span>
                  </div>
                </div>
                <div class="event-info">
                  <div>
                    <p class="event-category">{{ event.category }} <span>·</span> 📍 {{ event.place }}</p>
                    <h3>{{ event.name }}</h3>
                    <p class="event-artist">{{ event.artist }}</p>
                    <p class="event-venue">🏛️ {{ event.venue }}</p>
                  </div>
                  <div class="event-bottom">
                    <div>
                      <span>Harga Tiket Mulai</span>
                      <strong>{{ event.price }}</strong>
                    </div>
                    <NuxtLink
                      :to="`/tiket/${event.id}`"
                      class="detail-link"
                      @click.stop
                    >
                      {{ event.status === 'habis' ? 'Detail Acara ↗' : 'Beli Tiket ↗' }}
                    </NuxtLink>
                  </div>
                </div>
              </article>
            </div>

            <!-- Kontrol Load More Bertahap dengan Progress Bar -->
            <div class="load-more-container">
              <div class="load-progress-bar">
                <div class="load-progress-fill" :style="{ width: `${(loadMoreEvents.length / filteredEvents.length) * 100}%` }"></div>
              </div>
              <p class="load-progress-text">
                Menampilkan {{ loadMoreEvents.length }} dari {{ filteredEvents.length }} acara
              </p>
              <button
                v-if="hasMoreToLoad"
                type="button"
                class="btn-load-more"
                @click="loadMore"
              >
                Muat 6 Acara Berikutnya (Sisa {{ filteredEvents.length - loadMoreEvents.length }}) ↓
              </button>
              <p v-else class="all-loaded-text">✓ Semua acara yang cocok telah dimuat</p>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer Konsisten -->
    <footer class="site-footer">
      <p>© 2026 Tickounn. Tiket konser pilihan dengan visual panggung sinematik.</p>
      <NuxtLink to="/">← Kembali ke Beranda</NuxtLink>
    </footer>
  </div>
</template>
