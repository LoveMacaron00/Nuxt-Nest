<script setup lang="ts">
/**
 * Senior Tip: ใช้ definePageMeta หากต้องการเปลี่ยน Layout 
 * หรือเพิ่ม Middleware เฉพาะหน้านี้
 */
definePageMeta({
  layout: 'default' // ค่าเริ่มต้นคือ default อยู่แล้ว ใส่เพื่อความชัดเจน (Explicit)
})

const features = [
  { title: 'Nuxt 4', desc: 'Full-stack framework', icon: 'mdi-nuxt' },
  { title: 'Vuetify 3', desc: 'Material Design UI', icon: 'mdi-vuetify' },
  { title: 'Clean Code', desc: 'Solid Architecture', icon: 'mdi-shield-check' }
]
</script>

<template>
  <v-container>
    <v-row class="py-10 text-center" justify="center">
      <v-col cols="12" md="8">
        <h1 class="text-h3 font-weight-bold mb-4">
          Main Dashboard
        </h1>
        <p class="text-body-1 text-medium-emphasis">
          ยินดีต้อนรับสู่ระบบที่คุณพัฒนาด้วยสถาปัตยกรรมแบบแยกส่วน (Modular)
        </p>
      </v-col>
    </v-row>

    <v-row mt-6>
      <v-col v-for="item in features" :key="item.title" cols="12" sm="4">
        <v-card border flat class="pa-4 h-100">
          <v-icon color="primary" size="large" class="mb-2">{{ item.icon }}</v-icon>
          <v-card-title class="px-0">{{ item.title }}</v-card-title>
          <v-card-text class="px-0">
            {{ item.desc }}
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>