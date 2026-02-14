<script setup lang="ts">
import { computed, watch } from 'vue';
import { useQueryClient } from '@tanstack/vue-query';
import { useAuthStore } from '../stores/auth';
import { useUsersQuery } from '../composables/useUsersQuery';
import { useDashboardQuery } from '../composables/useDashboardQuery';

const auth = useAuthStore();
const queryClient = useQueryClient();

const { data: usersData } = useUsersQuery();
const { data: dashboard } = useDashboardQuery();

// Sync fetched users into auth store so the switcher dropdown works
watch(usersData, (val) => {
  if (val) auth.users = val;
}, { immediate: true });

const pendingCount = computed(() => dashboard.value?.pending || 0);

// Clear all cached data when user switches
watch(() => auth.currentUser.id, () => {
  queryClient.clear();
});

function onSwitchUser(e: Event) {
  const target = e.target as HTMLSelectElement;
  auth.switchUser(target.value);
}
</script>

<template>
  <aside class="sidebar">
    <!-- Brand -->
    <div class="sidebar-brand">
      <div class="brand-icon">R</div>
      <div>
        <h1>Recolour</h1>
        <span>Ticket System</span>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="sidebar-nav">
      <div class="nav-section">
        <div class="nav-section-title">Main</div>

        <router-link to="/" class="nav-item" exact-active-class="active">
          <span class="nav-icon">&#9632;</span> Dashboard
        </router-link>

        <router-link to="/tickets" class="nav-item" active-class="active">
          <span class="nav-icon">&#9998;</span> Ticket Queue
          <span v-if="pendingCount > 0" class="badge">{{ pendingCount }}</span>
        </router-link>

        <router-link to="/create" class="nav-item" active-class="active">
          <span class="nav-icon">&#10010;</span> New Ticket
        </router-link>
      </div>

      <div class="nav-section">
        <div class="nav-section-title">Library</div>

        <router-link to="/approved" class="nav-item" active-class="active">
          <span class="nav-icon">&#10004;</span> Approved Photos
        </router-link>

        <router-link to="/partners" class="nav-item" active-class="active">
          <span class="nav-icon">&#9733;</span> Partner Overview
        </router-link>
      </div>
    </nav>

    <!-- User Switcher -->
    <div class="sidebar-footer">
      <div class="user-switcher">
        <div class="user-avatar" :style="{ background: auth.avatarColor }">
          {{ auth.currentUser.name.charAt(0) }}
        </div>
        <div class="user-info">
          <div class="name">{{ auth.currentUser.name }}</div>
          <div class="role">
            <span class="role-tag" :class="'role-' + auth.currentUser.role">
              {{ auth.currentUser.role }}
            </span>
          </div>
        </div>
        <select
          class="user-select"
          :value="auth.currentUser.id"
          @change="onSwitchUser"
        >
          <option v-for="u in auth.users" :key="u.id" :value="u.id">
            {{ u.name }} ({{ u.role }})
          </option>
        </select>
      </div>
    </div>
  </aside>
</template>
