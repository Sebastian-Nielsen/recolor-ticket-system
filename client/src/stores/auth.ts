import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type {User} from "../../../shared/types.ts";

export const useAuthStore = defineStore('auth', () => {
  const users = ref<User[]>([]);
  const currentUser = ref<User>({ id: 'u1', name: 'Sebastian', role: 'operator', email: 'sebastian@example.com' });

  const isManager = computed(() => currentUser.value.role === 'manager');
  const isOperator = computed(() => currentUser.value.role === 'operator');
  const avatarColor = computed(() => (isManager.value ? '#a855f7' : '#6366f1'));

  async function fetchUsers() {
    const res = await fetch('/api/users');
    users.value = await res.json();
  }

  function switchUser(userId: string) {
    const user = users.value.find((u) => u.id === userId);
    if (user) currentUser.value = { ...user };
  }

  /** Returns default headers for API calls (role + user id). */
  function authHeaders() {
    return {
      'Content-Type': 'application/json',
      'X-User-Id': currentUser.value.id,
      'X-User-Role': currentUser.value.role,
    };
  }

  return { users, currentUser, isManager, isOperator, avatarColor, fetchUsers, switchUser, authHeaders };
});
