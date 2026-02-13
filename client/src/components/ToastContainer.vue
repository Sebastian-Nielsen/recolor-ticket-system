<script setup lang="ts">
import { useToastStore } from '../stores/toast';

const toastStore = useToastStore();
</script>

<template>
  <div class="toast-container">
    <Transition
      v-for="t in toastStore.toasts"
      :key="t.id"
      name="toast"
      appear
    >
      <div class="toast" :class="t.type">
        {{ t.message }}
      </div>
    </Transition>
  </div>
</template>
