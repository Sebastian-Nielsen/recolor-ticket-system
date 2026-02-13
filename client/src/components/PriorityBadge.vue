<script setup lang="ts">
import type {Priority} from "../../../shared/types.ts";

defineProps<{
  priority: Priority;
}>();
</script>

<template>
  <span class="priority-badge" :class="'priority-' + priority">
    {{ priority }}
  </span>
</template>
