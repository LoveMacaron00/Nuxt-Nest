<template>
  <v-app-bar flat border color="surface">
    <v-app-bar-title font-weight-bold>My Project</v-app-bar-title>
    <v-spacer />
    <v-btn to="/" variant="text">Home</v-btn>
    <v-btn to="/todos" variant="text" v-if="authStore.user">Todos</v-btn>
    <v-btn to="/calendar" variant="text" v-if="authStore.user">Calendar</v-btn>
    <v-btn to="/about" variant="text">About</v-btn>

    <!-- Auth Buttons -->
    <template v-if="authStore.user">
      <v-menu>
        <template v-slot:activator="{ props }">
          <v-btn v-bind="props" variant="text" prepend-icon="mdi-account-circle">
            {{ authStore.user.firstName }}
          </v-btn>
        </template>
        <v-list>
          <v-list-item @click="handleLogout">
            <v-list-item-title>Logout</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </template>
    <template v-else>
      <v-btn to="/login" variant="outlined" class="ml-2" color="secondary">Login</v-btn>
    </template>
  </v-app-bar>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/useAuthStore'
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

onMounted(() => {
  authStore.initAuth()
})

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>
