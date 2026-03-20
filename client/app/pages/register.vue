<template>
  <v-container class="fill-height d-flex justify-center align-center">
    <v-card width="400" elevation="10" class="pa-6">
      <v-card-title class="text-h5 text-center font-weight-bold mb-4">
        สร้างบัญชีใหม่
      </v-card-title>

      <v-alert v-if="authStore.error" type="error" class="mb-4" variant="tonal" closable>
        {{ authStore.error }}
      </v-alert>

      <v-form @submit.prevent="handleRegister">
        <v-text-field
          v-model="form.firstName"
          label="First Name"
          variant="outlined"
          prepend-inner-icon="mdi-account"
          required
        ></v-text-field>

        <v-text-field
          v-model="form.lastName"
          label="Last Name"
          variant="outlined"
          prepend-inner-icon="mdi-account-outline"
          required
        ></v-text-field>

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
          label="Password (min. 6 chars)"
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
          Register
        </v-btn>
      </v-form>

      <v-divider class="my-4"></v-divider>

      <div class="text-center">
        <span>มีบัญชีอยู่แล้ว?</span>
        <v-btn variant="text" color="primary" to="/login" class="ml-2">
          เข้าสู่ระบบ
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
  firstName: '',
  lastName: '',
  email: '',
  password: ''
})

async function handleRegister() {
  try {
    await authStore.register(form)
    // ถ้าระบบสมบูรณ์ ให้ไปหน้าหลัก
    router.push('/')
  } catch (err) {
    console.error('Registration failed', err)
  }
}
</script>