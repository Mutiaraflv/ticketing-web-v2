<script setup>
import { computed, onMounted } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useCart } from '~/composables/useCart'

defineProps({
  active: {
    type: String,
    default: '',
  },
})

const { user, initAuth } = useAuth()
const { cartCount, initCart } = useCart()

onMounted(() => {
  initAuth()
  initCart()
})

const userInitial = computed(() => {
  if (!user.value?.name) return 'U'
  return user.value.name.trim().charAt(0).toUpperCase()
})
</script>

<template>
  <header class="site-header">
    <nav class="nav-shell" aria-label="Navigasi utama">
      <NuxtLink class="wordmark" to="/">Tick<span>ou</span>nn.</NuxtLink>

      <div class="nav-links">
        <NuxtLink to="/" :class="{ active: active === 'beranda' }">Beranda</NuxtLink>
        <NuxtLink to="/tiket" :class="{ active: active === 'tiket' }">Jelajah Tiket</NuxtLink>
        <NuxtLink
          v-if="user?.role === 'admin'"
          to="/admin/tiket"
          :class="{ active: active === 'admin' }"
        >
          Kelola Tiket
        </NuxtLink>
      </div>

      <!-- Ujung kanan: Ikon Keranjang + Ikon Profil -->
      <div class="nav-right-group">
        <NuxtLink
          class="nav-icon-btn"
          :class="{ active: active === 'keranjang' }"
          to="/keranjang"
          aria-label="Keranjang tiket"
          title="Keranjang"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
          </svg>
          <span v-if="cartCount > 0" class="nav-badge">{{ cartCount }}</span>
        </NuxtLink>

        <NuxtLink
          v-if="user"
          class="nav-icon-btn is-logged-in"
          :class="{ active: active === 'profil' }"
          to="/profil"
          :aria-label="`Profil ${user.name}`"
          :title="`${user.name} (${user.role === 'admin' ? 'Admin' : 'Member'})`"
        >
          <span class="nav-avatar-initial" aria-hidden="true">{{ userInitial }}</span>
          <span v-if="user.role === 'admin'" class="nav-admin-indicator" aria-hidden="true" />
        </NuxtLink>

        <NuxtLink
          v-else
          class="nav-icon-btn"
          :class="{ active: active === 'login' }"
          to="/login"
          aria-label="Masuk ke akun"
          title="Masuk / Profil"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </NuxtLink>
      </div>
    </nav>
  </header>
</template>
