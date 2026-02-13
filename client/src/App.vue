<script setup lang="ts">
import AppSidebar from './components/AppSidebar.vue';
import ToastContainer from './components/ToastContainer.vue';
</script>

<template>
  <AppSidebar />
  <main class="main-content">
    <router-view />
  </main>
  <ToastContainer />
</template>
