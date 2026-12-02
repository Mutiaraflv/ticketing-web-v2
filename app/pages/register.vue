<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '~/composables/useAuth'

const router = useRouter()
const { registerUser } = useAuth()

const fullName = ref('')
const email = ref('')
const phone = ref('')
const password = ref('')
const showPassword = ref(false)
const errorMessage = ref('')
const isSubmitting = ref(false)

function handleRegister() {
  errorMessage.value = ''

  if (!fullName.value.trim() || !email.value.trim() || !phone.value.trim() || password.value.length < 6) {
    errorMessage.value = 'Lengkapi seluruh data dan gunakan kata sandi minimal 6 karakter.'
    return
  }

  isSubmitting.value = true
  registerUser({
    name: fullName.value,
    email: email.value,
    phone: phone.value,
  })
  router.push('/profil')
}
</script>

<template>
  <div
    class="site mood-cyber palette-midnight heading-condensed body-rounded header-glass buttons-pill decor-glow page-auth auth-style-split-type"
  >
    <SiteHeader active="login" />

    <main class="auth-main">
      <section class="auth-card" aria-labelledby="register-heading">
        <div class="auth-head">
          <p class="auth-kicker">TICKOUNN</p>
          <h1 id="register-heading">Daftar Akun</h1>
          <p class="auth-subtitle">Buat akun untuk memesan tiket konser lebih cepat.</p>
        </div>

        <form class="auth-form" @submit.prevent="handleRegister">
          <label class="auth-field">
            <span>Nama Lengkap</span>
            <input
              v-model="fullName"
              type="text"
              required
              autocomplete="name"
              placeholder="Sesuai kartu identitas"
            >
          </label>

          <label class="auth-field">
            <span>Email</span>
            <input
              v-model="email"
              type="email"
              required
              autocomplete="email"
              placeholder="nama@email.com"
            >
          </label>

          <label class="auth-field">
            <span>Nomor WhatsApp</span>
            <input
              v-model="phone"
              type="tel"
              required
              autocomplete="tel"
              placeholder="081234567890"
            >
          </label>

          <label class="auth-field">
            <span>Kata Sandi</span>
            <div class="auth-input-wrap">
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                required
                minlength="6"
                autocomplete="new-password"
                placeholder="Minimal 6 karakter"
              >
              <button
                type="button"
                class="auth-toggle-pw"
                :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
                @click="showPassword = !showPassword"
              >
                <svg v-if="!showPassword" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M2.5 10C4.2 6.8 6.9 5.2 10 5.2C13.1 5.2 15.8 6.8 17.5 10C15.8 13.2 13.1 14.8 10 14.8C6.9 14.8 4.2 13.2 2.5 10Z" stroke="currentColor" stroke-width="1.5" />
                  <circle cx="10" cy="10" r="2.4" stroke="currentColor" stroke-width="1.5" />
                </svg>
                <svg v-else viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M3 3L17 17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                  <path d="M8.4 5.4C8.9 5.3 9.5 5.2 10 5.2C13.1 5.2 15.8 6.8 17.5 10C16.8 11.3 15.9 12.4 14.8 13.2M11.7 14.5C11.1 14.7 10.6 14.8 10 14.8C6.9 14.8 4.2 13.2 2.5 10C3.4 8.3 4.6 7 6 6.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                </svg>
              </button>
            </div>
          </label>

          <p v-if="errorMessage" class="auth-error" role="alert">{{ errorMessage }}</p>

          <button type="submit" class="auth-submit" :disabled="isSubmitting">
            {{ isSubmitting ? 'Memproses...' : 'Buat Akun' }}
          </button>
        </form>

        <p class="auth-switch">
          Sudah punya akun?
          <NuxtLink to="/login">Masuk di sini</NuxtLink>
        </p>
      </section>
    </main>
  </div>
</template>
