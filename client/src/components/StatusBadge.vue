<script setup lang="ts">
import type {TicketStatus} from "../../../shared/types.ts";

defineProps<{
  status: TicketStatus;
}>();
</script>

<template>
  <span class="status-badge" :class="'status-' + status.replace(/\s/g, '')">
    <span class="dot"></span>
    {{ status }}
  </span>
</template>
