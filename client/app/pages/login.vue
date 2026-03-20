<template>
  <v-container class="fill-height d-flex justify-center align-center">
    <v-card width="400" elevation="10" class="pa-6">
      <v-card-title class="text-h5 text-center font-weight-bold mb-4">
        เข้าสู่ระบบ
      </v-card-title>

      <v-alert v-if="authStore.error" type="error" class="mb-4" variant="tonal" closable>
        {{ authStore.error }}
      </v-alert>

      <v-form @submit.prevent="handleLogin">
        <v-text-field
          v-model="form.email"
          label="Email"
          type="email"
          variant="outlined"
          prepend-inner-icon="mdi-email"
          required
        ></v-text-field>

        <v-text-field
          v-model="form.password"
          label="Password"
          type="password"
          variant="outlined"
          prepend-inner-icon="mdi-lock"
          required
        ></v-text-field>

        <v-btn
          type="submit"
          color="secondary"
          block
          size="large"
          class="mt-2"
          :loading="authStore.loading"
        >
          Login
        </v-btn>
      </v-form>

      <v-divider class="my-4"></v-divider>

      <div class="text-center">
        <span>ยังไม่มีบัญชีใช่ไหม?</span>
        <v-btn variant="text" color="primary" to="/register" class="ml-2">
          ลงทะเบียนที่นี่
        </v-btn>
      </div>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '~/stores/useAuthStore'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
  email: '',
  password: ''
})

async function handleLogin() {
  try {
    await authStore.login(form)
    // ถ้าระบบสมบูรณ์ ให้ไปหน้า index หรือ dashboard
    router.push('/')
  } catch (err) {
    // Error ถูกจัดการที่ store แล้ว
    console.error('Login failed', err)
  }
}
</script>