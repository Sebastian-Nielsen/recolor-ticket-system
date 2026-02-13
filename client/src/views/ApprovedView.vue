<script setup lang="ts">
import { onMounted } from 'vue';
import { useTicketStore } from '../stores/tickets';

const store = useTicketStore();

onMounted(async () => {
  await store.fetchApproved();
});

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
</script>

<template>
  <div>
    <div class="page-header">
      <h2>Approved Photos Library</h2>
      <p>All approved recoloured photos ready for production</p>
    </div>

    <div v-if="store.approvedPhotos.length" class="approved-grid">
      <div v-for="p in store.approvedPhotos" :key="p.id" class="card approved-card">
        <div class="thumb-strip">
          <img
            v-for="img in p.images.slice(0, 4)"
            :key="img"
            :src="`/api/images/${img}`"
            loading="lazy"
          />
        </div>
        <div class="approved-info">
          <div class="approved-title">{{ p.title }}</div>
          <div class="color-swatches" style="margin-top: 6px">
            <span v-for="c in p.pantoneColors" :key="c" class="color-swatch">{{ c }}</span>
            <span v-if="p.aopPattern" class="color-swatch aop-swatch">{{ p.aopPattern }}</span>
          </div>
          <div class="approved-meta">
            <span>Ticket: {{ p.ticketId }}</span>
            <span>{{ formatDate(p.approvedAt) }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="icon">&#128247;</div>
      <h3>No approved photos yet</h3>
      <p>Completed tickets need manager approval to appear here</p>
    </div>
  </div>
</template>
