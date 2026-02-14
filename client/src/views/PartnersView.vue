<script setup lang="ts">
import { usePartnersQuery } from '../composables/usePartnersQuery';

const { data: partners, isLoading } = usePartnersQuery();
</script>

<template>
  <div>
    <div class="page-header">
      <h2>Partner Overview</h2>
      <p>Recolour partners and their current workload</p>
    </div>

    <div v-if="isLoading" class="empty-state">
      <div class="icon">&#9203;</div>
      <h3>Loading partners...</h3>
    </div>

    <div v-else class="partner-grid">
      <div v-for="p in partners" :key="p.id" class="card partner-card">
        <div class="partner-name">{{ p.name }}</div>
        <div class="partner-specialty">{{ p.specialty }}</div>
        <div class="partner-turnaround">
          Avg turnaround: <strong>{{ p.avgTurnaround }}</strong>
        </div>
        <div class="partner-stats">
          <div class="partner-stat">
            <div class="stat-val stat-active">{{ (p as any).activeTickets }}</div>
            <div class="stat-label">Active</div>
          </div>
          <div class="partner-stat">
            <div class="stat-val stat-completed">{{ (p as any).completedTickets }}</div>
            <div class="stat-label">Completed</div>
          </div>
          <div class="partner-stat">
            <div class="stat-val">{{ (p as any).totalTickets }}</div>
            <div class="stat-label">Total</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
