<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { categoriesList } from '~/data/events'
import { useEventsStore } from '~/composables/useEventsStore'

const router = useRouter()
const { events, initEvents } = useEventsStore()

// Foto-foto konser eksklusif khusus untuk banner Hero (berbeda dari foto kartu acara)
const heroImages = [
  { id: 'photo-1470225620780-dba8ba36b745', caption: 'Panggung utama festival megah' },
  { id: 'photo-1540039155733-5bb30b53aa14', caption: 'Lautan penonton & sorotan laser panggung' },
  { id: 'photo-1492684223066-81342ee5ff30', caption: 'Pesta musik & pendaran cahaya malam' },
  { id: 'photo-1516450360452-9312f5e86fc7', caption: 'Pertunjukan musik & atmosfer neon' },
]
const currentHeroIndex = ref(0)
let heroTimer = null

onMounted(() => {
  initEvents()
  heroTimer = setInterval(() => {
    currentHeroIndex.value = (currentHeroIndex.value + 1) % heroImages.length
  }, 4800)
})

onUnmounted(() => {
  if (heroTimer) clearInterval(heroTimer)
})

// Filter Genre & Pencarian di Beranda
const searchText = ref('')
const selectedCategory = ref('Semua')
const categories = categoriesList

// Konser pilihan & paling diburu yang tampil di slider horizontal beranda
const visibleEvents = computed(() => {
  return events.value.filter((event) => {
    const query = searchText.value.toLowerCase().trim()
    const matchesSearch = !query || `${event.name} ${event.artist} ${event.place} ${event.venue}`.toLowerCase().includes(query)
    const matchesCategory = selectedCategory.value === 'Semua' || event.category === selectedCategory.value
    return matchesSearch && matchesCategory
  })
})

function imageUrl(image, width = 900) {
  return `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=82`
}

function orderTicket(event) {
  router.push(`/tiket/${event.id}`)
}
</script>

<template>
  <div class="site mood-cyber palette-midnight heading-condensed body-rounded cards-wide card-look-split card-border-shadow header-glass photos-dramatic spacing-regular buttons-pill decor-glow">
    <SiteHeader active="beranda" />

    <main>

      <section id="beranda" class="hero hero-layout-banner">
        <div class="hero-copy">
          <p class="eyebrow"><span class="live-dot"></span><span class="eyebrow-line"></span> Tiket pertunjukan pilihan</p>
          <h1>Musik paling terasa <em>saat kita ada di sana.</em></h1>
          <p class="hero-description">Temukan konser yang ingin kamu datangi. Pilih acaranya, ajak temanmu, dan nikmati malamnya.</p>
          <a href="#acara" class="primary-link">Lihat acara mendatang <span aria-hidden="true">↓</span></a>
          <p class="hero-caption">JAKARTA · BANDUNG · YOGYAKARTA</p>
        </div>
        <div class="hero-image-wrap">
          <img
            v-for="(img, idx) in heroImages"
            :key="img.id"
            class="hero-image"
            :class="{ active: currentHeroIndex === idx }"
            :src="imageUrl(img.id, 1400)"
            :alt="`Suasana konser - ${img.caption}`"
            loading="lazy"
          >
          <div class="hero-slider-indicators">
            <button
              v-for="(_, idx) in heroImages"
              :key="idx"
              type="button"
              class="hero-dot"
              :class="{ active: currentHeroIndex === idx }"
              :aria-label="`Slide ${idx + 1}`"
              @click="currentHeroIndex = idx"
            />
          </div>
        </div>
      </section>

      <section id="acara" class="events-section">
        <div class="section-heading">
          <div>
            <p class="eyebrow"><span class="live-dot"></span> PALING DIBURU MINGGU INI</p>
            <h2>Pilihan acara</h2>
            <p class="section-subtitle">Pilih konser favoritmu atau cari berdasarkan musisi & kota.</p>
          </div>
          <label class="search-box">
            <span aria-hidden="true">⌕</span>
            <input v-model="searchText" type="search" placeholder="Cari acara atau kota" aria-label="Cari acara atau kota">
          </label>
        </div>

        <!-- Filter Genre / Kategori -->
        <div class="filters" aria-label="Filter kategori">
          <button
            v-for="category in categories"
            :key="category"
            type="button"
            class="filter-button"
            :class="{ active: selectedCategory === category }"
            @click="selectedCategory = category"
          >
            {{ category }}
          </button>
        </div>

        <!-- Slide Horizontal Paling Diburu -->
        <div v-if="visibleEvents.length" class="trending-carousel-wrap">
          <div class="trending-carousel">
            <article
              v-for="event in visibleEvents"
              :key="`event-${event.id}`"
              class="trending-card"
              :class="{ 'card-sold-out': event.status === 'habis' }"
              @click="orderTicket(event)"
            >
              <div class="trending-image-wrap">
                <img :src="imageUrl(event.image, 600)" :alt="event.name" class="trending-image" loading="lazy" />
                <span class="status-pill" :class="`status-${event.status}`">{{ event.statusLabel }}</span>
                <span class="trending-city-badge">📍 {{ event.place }}</span>
              </div>
              <div class="trending-body">
                <p class="trending-date">{{ event.date }} · {{ event.category }}</p>
                <h3>{{ event.name }}</h3>
                <p class="trending-artist">{{ event.artist }}</p>
                <div class="trending-bottom">
                  <div>
                    <span class="trending-price-label">Mulai dari</span>
                    <strong>{{ event.price }}</strong>
                  </div>
                  <NuxtLink :to="`/tiket/${event.id}`" class="btn-quick-buy" @click.stop>
                    {{ event.status === 'habis' ? 'Detail ↗' : 'Beli ↗' }}
                  </NuxtLink>
                </div>
              </div>
            </article>
          </div>
        </div>

        <p v-else class="empty-state">
          Belum ada konser yang cocok dengan pencarianmu.
          <button type="button" class="simple-text-link" style="margin-left: 8px;" @click="searchText = ''; selectedCategory = 'Semua'">
            Reset filter ↺
          </button>
        </p>

        <!-- Satu-satunya Link 'Lihat semua tiket' yang diletakkan rapi di bawah slider -->
        <div class="section-footer-action">
          <NuxtLink to="/tiket" class="simple-text-link">
            Lihat semua tiket <span aria-hidden="true">→</span>
          </NuxtLink>
        </div>
      </section>

      <section id="cara-kerja" class="how-section">
        <div class="how-heading"><p class="eyebrow">TANPA RIBET</p><h2>Tinggal pilih dan berangkat.</h2></div>
        <div class="steps">
          <article><span>01</span><h3>Temukan acara</h3><p>Lihat jadwal konser dan festival yang akan datang.</p></article>
          <article><span>02</span><h3>Pilih tiket</h3><p>Tentukan acara dan tiket yang paling pas untukmu.</p></article>
          <article><span>03</span><h3>Nikmati langsung</h3><p>Simpan tanggalnya, lalu nikmati musiknya.</p></article>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <NuxtLink class="wordmark" to="/">Tick<span>ou</span>nn.</NuxtLink>
      <p>Temukan musik. Buat kenangan. © 2026</p>
      <NuxtLink to="/tiket" class="simple-text-link">Lihat semua tiket <span aria-hidden="true">→</span></NuxtLink>
    </footer>
  </div>
</template>
