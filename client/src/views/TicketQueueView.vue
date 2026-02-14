<script setup lang="ts">
import { ref, computed } from 'vue';
import { useTicketsQuery } from '../composables/useTicketsQuery';
import { usePartnersQuery } from '../composables/usePartnersQuery';
import StatusBadge from '../components/StatusBadge.vue';
import PriorityBadge from '../components/PriorityBadge.vue';
import type { TicketStatus } from '../../../shared/types';

const emptyFilters = ref({});
const { data: tickets, isLoading } = useTicketsQuery(emptyFilters);
const { data: partners } = usePartnersQuery();

const statusFilter = ref<TicketStatus | ''>('');
const allStatuses: TicketStatus[] = ['Pending', 'Sent', 'In Progress', 'Completed', 'Rejected', 'Approved'];

const filteredTickets = computed(() => {
  const list = tickets.value || [];
  if (!statusFilter.value) return list;
  return list.filter((t) => t.status === statusFilter.value);
});

function partnerName(partnerId: string) {
  const p = partners.value?.find((p) => p.id === partnerId);
  return p ? p.name : partnerId;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
</script>

<template>
  <div>
    <div class="page-header">
      <h2>Ticket Queue</h2>
      <p>All recolour requests and their current status</p>
    </div>

    <!-- Filter chips -->
    <div class="filters-bar">
      <span class="filter-label">Status:</span>
      <button
        class="filter-chip"
        :class="{ active: statusFilter === '' }"
        @click="statusFilter = ''"
      >
        All
      </button>
      <button
        v-for="s in allStatuses"
        :key="s"
        class="filter-chip"
        :class="{ active: statusFilter === s }"
        @click="statusFilter = s"
      >
        {{ s }}
      </button>
    </div>

    <!-- Ticket Table -->
    <div class="card">
      <div class="card-body" style="padding: 0">
        <div v-if="isLoading" class="empty-state">
          <div class="icon">&#9203;</div>
          <h3>Loading tickets...</h3>
        </div>

        <table v-else-if="filteredTickets.length" class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Style</th>
              <th>Priority</th>
              <th>Partner</th>
              <th>Status</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="t in filteredTickets" :key="t.id">
              <td class="ticket-id">{{ t.id }}</td>
              <td>
                <div style="font-weight: 500">{{ t.title }}</div>
                <div class="sub-text">{{ t.photoId }}</div>
              </td>
              <td>{{ t.style }}</td>
              <td><PriorityBadge :priority="t.priority" /></td>
              <td>{{ partnerName(t.partnerId) }}</td>
              <td><StatusBadge :status="t.status" /></td>
              <td class="date-cell">{{ formatDate(t.createdAt) }}</td>
              <td>
                <router-link :to="`/tickets/${t.id}`" class="btn btn-sm btn-ghost">
                  View
                </router-link>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-else class="empty-state">
          <div class="icon">&#128196;</div>
          <h3>No tickets found</h3>
          <p>Try adjusting your filters</p>
        </div>
      </div>
    </div>
  </div>
</template>
