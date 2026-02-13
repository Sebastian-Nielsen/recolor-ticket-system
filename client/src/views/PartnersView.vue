<script setup lang="ts">
import { onMounted } from 'vue';
import { useTicketStore } from '../stores/tickets';

const store = useTicketStore();

onMounted(async () => {
  await store.fetchPartners();
});
</script>

<template>
  <div>
    <div class="page-header">
      <h2>Partner Overview</h2>
      <p>Recolour partners and their current workload</p>
    </div>

    <div class="partner-grid">
      <div v-for="p in store.partners" :key="p.id" class="card partner-card">
        <div class="partner-name">{{ p.name }}</div>
        <div class="partner-specialty">{{ p.specialty }}</div>
        <div class="partner-turnaround">
          Avg turnaround: <strong>{{ p.avgTurnaround }}</strong>
        </div>
        <div class="partner-stats">
          <div class="partner-stat">
            <div class="stat-val stat-active">{{ p.activeTickets }}</div>
            <div class="stat-label">Active</div>
          </div>
          <div class="partner-stat">
            <div class="stat-val stat-completed">{{ p.completedTickets }}</div>
            <div class="stat-label">Completed</div>
          </div>
          <div class="partner-stat">
            <div class="stat-val">{{ p.totalTickets }}</div>
            <div class="stat-label">Total</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
