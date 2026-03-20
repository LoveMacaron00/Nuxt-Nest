<template>
  <v-app shadow>
    <LayoutAppNavbar />

    <v-main>
      <v-container fluid>
        <slot /> </v-container>
    </v-main>

    <LayoutAppFooter />
  </v-app>
</template>

<script setup lang="ts">
// จัดการ Global State สำหรับ Layout เช่น Drawer Open/Close ที่นี่
</script>