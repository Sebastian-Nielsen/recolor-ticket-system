<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useDashboardQuery } from '../composables/useDashboardQuery';
import { useTicketsQuery } from '../composables/useTicketsQuery';
import StatusBadge from '../components/StatusBadge.vue';
import PriorityBadge from '../components/PriorityBadge.vue';

const router = useRouter();

const emptyFilters = ref({});
const { data: dashboard } = useDashboardQuery();
const { data: tickets } = useTicketsQuery(emptyFilters);

const stats = computed(() => dashboard.value || {
  totalTickets: 0,
  pending: 0,
  sent: 0,
  inProgress: 0,
  completed: 0,
  rejected: 0,
  awaitingApproval: 0,
  approvedPhotos: 0,
  highPriority: 0,
  partnerBreakdown: [],
});

const recentTickets = computed(() => {
  const pages = tickets.value?.pages;
  if (!pages) return [];
  return pages.flatMap((p) => p.data).slice(0, 5);
});

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
</script>

<template>
  <div>
    <div class="page-header">
      <h2>Dashboard</h2>
      <p>Overview of your recolour ticket pipeline</p>
    </div>

    <!-- KPI Cards -->
    <div class="kpi-grid">
      <div class="kpi-card accent-primary">
        <div class="kpi-label">Total Tickets</div>
        <div class="kpi-value">{{ stats.totalTickets }}</div>
      </div>
      <div class="kpi-card accent-warning">
        <div class="kpi-label">Pending</div>
        <div class="kpi-value">{{ stats.pending }}</div>
        <div class="kpi-sub">Awaiting assignment</div>
      </div>
      <div class="kpi-card accent-info">
        <div class="kpi-label">In Progress</div>
        <div class="kpi-value">{{ (stats.inProgress || 0) + (stats.sent || 0) }}</div>
        <div class="kpi-sub">{{ stats.sent }} sent, {{ stats.inProgress }} active</div>
      </div>
      <div class="kpi-card accent-success">
        <div class="kpi-label">Completed</div>
        <div class="kpi-value">{{ stats.completed }}</div>
        <div class="kpi-sub">{{ stats.awaitingApproval }} awaiting approval</div>
      </div>
      <div class="kpi-card accent-danger">
        <div class="kpi-label">High Priority Open</div>
        <div class="kpi-value">{{ stats.highPriority }}</div>
        <div class="kpi-sub">Needs attention</div>
      </div>
      <div class="kpi-card accent-purple">
        <div class="kpi-label">Approved Photos</div>
        <div class="kpi-value">{{ stats.approvedPhotos }}</div>
        <div class="kpi-sub">In library</div>
      </div>
    </div>

    <!-- Partner Workload Table -->
    <div class="card" style="margin-bottom: 24px">
      <div class="card-header">
        <h3>Partner Workload</h3>
      </div>
      <div class="card-body" style="padding: 0">
        <table class="data-table">
          <thead>
            <tr>
              <th>Partner</th>
              <th>Specialty</th>
              <th>Avg Turnaround</th>
              <th>Active</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in stats.partnerBreakdown" :key="p.id">
              <td style="font-weight: 600">{{ p.name }}</td>
              <td>{{ p.specialty }}</td>
              <td>{{ p.avgTurnaround }}</td>
              <td>
                <StatusBadge status="Sent" />
                {{ p.activeTickets }}
              </td>
              <td>{{ p.totalTickets }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Recent Tickets -->
    <div class="card">
      <div class="card-header">
        <h3>Recent Tickets</h3>
        <router-link to="/tickets" class="btn btn-sm">View all</router-link>
      </div>
      <div class="card-body" style="padding: 0">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="t in recentTickets"
              :key="t.id"
              class="clickable-row"
              @click="router.push(`/tickets/${t.id}`)"
            >
              <td class="ticket-id">{{ t.id }}</td>
              <td>{{ t.title }}</td>
              <td><PriorityBadge :priority="t.priority" /></td>
              <td><StatusBadge :status="t.status" /></td>
              <td class="date-cell">{{ formatDate(t.updatedAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
