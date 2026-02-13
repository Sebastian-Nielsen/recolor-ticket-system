<script setup lang="ts">
defineProps<{
  src: string | null;
}>();
defineEmits<{
  (e: 'close'): void;
}>();
</script>

<template>
  <Teleport to="body">
    <div v-if="src" class="lightbox-overlay" @click="$emit('close')">
      <img :src="src" alt="Enlarged view" />
    </div>
  </Teleport>
</template>
