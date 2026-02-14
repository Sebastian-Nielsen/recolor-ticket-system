<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAllTicketsQuery } from '../composables/useTicketsQuery';
import { usePartnersQuery } from '../composables/usePartnersQuery';
import StatusBadge from '../components/StatusBadge.vue';
import PriorityBadge from '../components/PriorityBadge.vue';
import {
  useVueTable,
  getCoreRowModel,
  getPaginationRowModel,
  createColumnHelper,
  FlexRender,
} from '@tanstack/vue-table';
import type { SortingState, PaginationState } from '@tanstack/vue-table';
import type { Ticket, TicketStatus, TicketSortField, SortDirection } from '../../../shared/types';

const route = useRoute();
const router = useRouter();
const { data: partners } = usePartnersQuery();

// ─── Filters (initialized from URL) ─────────────────────────────────────────
const validStatuses: TicketStatus[] = ['Pending', 'Sent', 'In Progress', 'Completed', 'Rejected', 'Approved'];
const initStatus = validStatuses.includes(route.query.status as TicketStatus)
  ? (route.query.status as TicketStatus)
  : '';
const statusFilter = ref<TicketStatus | ''>(initStatus);
const allStatuses = validStatuses;

// ─── Sorting (initialized from URL) ─────────────────────────────────────────
const initSortId = typeof route.query.sort === 'string' ? route.query.sort : 'createdAt';
const initSortDesc = route.query.order === 'asc' ? false : true;
const sorting = ref<SortingState>([{ id: initSortId, desc: initSortDesc }]);

// ─── Pagination (initialized from URL) ──────────────────────────────────────
const initPage = Number(route.query.page) || 0;
const pagination = ref<PaginationState>({ pageIndex: initPage, pageSize: 20 });

const queryParams = computed(() => {
  const sort = sorting.value[0];
  return {
    status: statusFilter.value || undefined,
    sortBy: (sort?.id as TicketSortField) || 'createdAt',
    sortDirection: (sort?.desc ? 'desc' : 'asc') as SortDirection,
  };
});

const {
  data: ticketsData,
  isLoading,
} = useAllTicketsQuery(queryParams);

const allTickets = computed<Ticket[]>(() => ticketsData.value ?? []);

// Reset to first page when filters or sorting change
let suppressUrlSync = false;
watch([statusFilter, sorting], () => {
  suppressUrlSync = true;
  pagination.value = { ...pagination.value, pageIndex: 0 };
  suppressUrlSync = false;
  syncQueryParams();
}, { deep: true });

// Sync pagination changes to URL
watch(pagination, () => {
  if (!suppressUrlSync) syncQueryParams();
}, { deep: true });

function syncQueryParams() {
  const query: Record<string, string> = {};
  if (pagination.value.pageIndex > 0) query.page = String(pagination.value.pageIndex);
  if (statusFilter.value) query.status = statusFilter.value;
  const sort = sorting.value[0];
  if (sort && sort.id !== 'createdAt') query.sort = sort.id;
  if (sort && !sort.desc) query.order = 'asc';
  router.replace({ query });
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function partnerName(partnerId: string) {
  const p = partners.value?.find((p) => p.id === partnerId);
  return p ? p.name : partnerId;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

// ─── TanStack Table ──────────────────────────────────────────────────────────
const columnHelper = createColumnHelper<Ticket>();

const columns = [
  columnHelper.accessor('id', {
    header: 'ID',
    enableSorting: false,
  }),
  columnHelper.accessor('title', {
    header: 'Title',
    enableSorting: true,
  }),
  columnHelper.accessor('style', {
    header: 'Style',
    enableSorting: false,
  }),
  columnHelper.accessor('priority', {
    header: 'Priority',
    enableSorting: true,
  }),
  columnHelper.accessor('partnerId', {
    header: 'Partner',
    enableSorting: false,
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    enableSorting: true,
  }),
  columnHelper.accessor('createdAt', {
    header: 'Created',
    enableSorting: true,
  }),
  columnHelper.display({
    id: 'actions',
    header: '',
  }),
];

const table = useVueTable({
  data: allTickets,
  columns,
  state: {
    get sorting() {
      return sorting.value;
    },
    get pagination() {
      return pagination.value;
    },
  },
  onSortingChange: (updaterOrValue) => {
    sorting.value =
      typeof updaterOrValue === 'function'
        ? updaterOrValue(sorting.value)
        : updaterOrValue;
  },
  onPaginationChange: (updaterOrValue) => {
    pagination.value =
      typeof updaterOrValue === 'function'
        ? updaterOrValue(pagination.value)
        : updaterOrValue;
  },
  getCoreRowModel: getCoreRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  manualSorting: true,
  enableMultiSort: false,
});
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

        <template v-else-if="allTickets.length">
          <div style="max-height: 70vh; overflow-y: auto">
            <table class="data-table">
              <thead>
                <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
                  <th
                    v-for="header in headerGroup.headers"
                    :key="header.id"
                    :colSpan="header.colSpan"
                    :class="{ 'sortable-header': header.column.getCanSort() }"
                    @click="header.column.getToggleSortingHandler()?.($event)"
                  >
                    <div class="th-content">
                      <FlexRender
                        v-if="!header.isPlaceholder"
                        :render="header.column.columnDef.header"
                        :props="header.getContext()"
                      />
                      <span v-if="header.column.getIsSorted()" class="sort-indicator">
                        {{ header.column.getIsSorted() === 'asc' ? '\u25B2' : '\u25BC' }}
                      </span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in table.getRowModel().rows" :key="row.id">
                  <td class="ticket-id">{{ row.original.id }}</td>
                  <td>
                    <div style="font-weight: 500">{{ row.original.title }}</div>
                    <div class="sub-text">{{ row.original.photoId }}</div>
                  </td>
                  <td>{{ row.original.style }}</td>
                  <td><PriorityBadge :priority="row.original.priority" /></td>
                  <td>{{ partnerName(row.original.partnerId) }}</td>
                  <td><StatusBadge :status="row.original.status" /></td>
                  <td class="date-cell">{{ formatDate(row.original.createdAt) }}</td>
                  <td>
                    <router-link :to="`/tickets/${row.original.id}`" class="btn btn-sm btn-ghost">
                      View
                    </router-link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div class="pagination-bar">
            <span class="pagination-info">
              {{ allTickets.length }} tickets &mdash;
              Page {{ table.getState().pagination.pageIndex + 1 }} of {{ table.getPageCount() }}
            </span>
            <div class="pagination-buttons">
              <button
                class="btn btn-sm btn-ghost"
                :disabled="!table.getCanPreviousPage()"
                @click="table.previousPage()"
              >
                Previous
              </button>
              <button
                class="btn btn-sm btn-ghost"
                :disabled="!table.getCanNextPage()"
                @click="table.nextPage()"
              >
                Next
              </button>
            </div>
          </div>
        </template>

        <div v-else class="empty-state">
          <div class="icon">&#128196;</div>
          <h3>No tickets found</h3>
          <p>Try adjusting your filters</p>
        </div>
      </div>
    </div>
  </div>
</template>
