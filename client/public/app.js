const { createApp, ref, computed, reactive, watch, onMounted, nextTick } = Vue;
const { createRouter, createWebHashHistory, useRouter, useRoute } = VueRouter;

const API = 'http://localhost:3001/api';

// ─── Shared State (simple reactive store instead of Pinia) ───────────────────

const store = reactive({
  currentUser: { id: 'u1', name: 'Sebastian', role: 'operator' },
  users: [],
  toasts: [],
});

function showToast(msg, type = 'success') {
  const t = { id: Date.now(), msg, type };
  store.toasts.push(t);
  setTimeout(() => {
    const idx = store.toasts.indexOf(t);
    if (idx > -1) store.toasts.splice(idx, 1);
  }, 3500);
}

function setUser(userId) {
  const u = store.users.find(u => u.id === userId);
  if (u) store.currentUser = { ...u };
}

async function api(path, opts = {}) {
  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': store.currentUser.id,
      'X-User-Role': store.currentUser.role,
      ...(opts.headers || {}),
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  return res.json();
}

// ─── Components ──────────────────────────────────────────────────────────────

// Toast container
const ToastContainer = {
  template: `
    <div class="toast-container">
      <div v-for="t in store.toasts" :key="t.id" class="toast" :class="t.type">{{ t.msg }}</div>
    </div>
  `,
  setup() { return { store }; }
};

// Sidebar
const Sidebar = {
  template: `
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-icon">R</div>
        <div>
          <h1>Recolour</h1>
          <span>Ticket System</span>
        </div>
      </div>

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
          <router-link to="/create" class="nav-item" active-class="active" v-if="canCreate">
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

      <div class="sidebar-footer">
        <div class="user-switcher" style="position:relative">
          <div class="user-avatar" :style="{ background: avatarColor }">
            {{ store.currentUser.name.charAt(0) }}
          </div>
          <div class="user-info">
            <div class="name">{{ store.currentUser.name }}</div>
            <div class="role">{{ store.currentUser.role }}</div>
          </div>
          <select @change="onSwitch($event)" :value="store.currentUser.id">
            <option v-for="u in store.users" :key="u.id" :value="u.id">
              {{ u.name }} ({{ u.role }})
            </option>
          </select>
        </div>
      </div>
    </aside>
  `,
  setup() {
    const pendingCount = ref(0);

    const canCreate = computed(() => store.currentUser.role === 'operator' || store.currentUser.role === 'manager');
    const avatarColor = computed(() => store.currentUser.role === 'manager' ? '#a855f7' : '#6366f1');

    async function loadCounts() {
      const data = await api('/dashboard');
      pendingCount.value = data.pending || 0;
    }

    function onSwitch(e) {
      setUser(e.target.value);
    }

    onMounted(loadCounts);

    return { store, pendingCount, canCreate, avatarColor, onSwitch };
  }
};

// ─── Dashboard View ──────────────────────────────────────────────────────────

const DashboardView = {
  template: `
    <div>
      <div class="page-header">
        <h2>Dashboard</h2>
        <p>Overview of your recolour ticket pipeline</p>
      </div>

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
          <div class="kpi-value">{{ stats.inProgress + stats.sent }}</div>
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
        <div class="kpi-card" style="border-top: 3px solid #8b5cf6">
          <div class="kpi-label">Approved Photos</div>
          <div class="kpi-value">{{ stats.approvedPhotos }}</div>
          <div class="kpi-sub">In library</div>
        </div>
      </div>

      <div class="card" style="margin-bottom: 24px">
        <div class="card-header">
          <h3>Partner Workload</h3>
        </div>
        <div class="card-body" style="padding:0">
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
                <td style="font-weight:600">{{ p.name }}</td>
                <td>{{ p.specialty }}</td>
                <td>{{ p.avgTurnaround }}</td>
                <td><span class="status-badge status-Sent"><span class="dot"></span>{{ p.activeTickets }}</span></td>
                <td>{{ p.totalTickets }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Recent Tickets</h3>
          <router-link to="/tickets" class="btn btn-sm">View all</router-link>
        </div>
        <div class="card-body" style="padding:0">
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
              <tr v-for="t in recentTickets" :key="t.id" @click="$router.push('/tickets/' + t.id)" style="cursor:pointer">
                <td style="font-weight:600; color: var(--primary)">{{ t.id }}</td>
                <td>{{ t.title }}</td>
                <td><span class="priority-badge" :class="'priority-' + t.priority">{{ t.priority }}</span></td>
                <td><span class="status-badge" :class="'status-' + t.status.replace(' ','')"><span class="dot"></span>{{ t.status }}</span></td>
                <td style="color: var(--text-secondary); font-size:12px">{{ formatDate(t.updatedAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  setup() {
    const stats = ref({ totalTickets: 0, pending: 0, sent: 0, inProgress: 0, completed: 0, rejected: 0, awaitingApproval: 0, approvedPhotos: 0, highPriority: 0, partnerBreakdown: [] });
    const recentTickets = ref([]);

    onMounted(async () => {
      stats.value = await api('/dashboard');
      recentTickets.value = (await api('/tickets')).slice(0, 5);
    });

    function formatDate(d) {
      return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    }

    return { stats, recentTickets, formatDate };
  }
};

// ─── Ticket Queue View ───────────────────────────────────────────────────────

const TicketQueueView = {
  template: `
    <div>
      <div class="page-header">
        <h2>Ticket Queue</h2>
        <p>All recolour requests and their current status</p>
      </div>

      <div class="filters-bar">
        <span style="font-size:13px; font-weight:600; color: var(--text-secondary)">Status:</span>
        <button class="filter-chip" :class="{ active: filter === '' }" @click="filter = ''">All</button>
        <button class="filter-chip" :class="{ active: filter === 'Pending' }" @click="filter = 'Pending'">Pending</button>
        <button class="filter-chip" :class="{ active: filter === 'Sent' }" @click="filter = 'Sent'">Sent</button>
        <button class="filter-chip" :class="{ active: filter === 'In Progress' }" @click="filter = 'In Progress'">In Progress</button>
        <button class="filter-chip" :class="{ active: filter === 'Completed' }" @click="filter = 'Completed'">Completed</button>
        <button class="filter-chip" :class="{ active: filter === 'Rejected' }" @click="filter = 'Rejected'">Rejected</button>
        <button class="filter-chip" :class="{ active: filter === 'Approved' }" @click="filter = 'Approved'">Approved</button>
      </div>

      <div class="card">
        <div class="card-body" style="padding:0">
          <table class="data-table" v-if="tickets.length">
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
              <tr v-for="t in tickets" :key="t.id">
                <td style="font-weight:600; color: var(--primary)">{{ t.id }}</td>
                <td>
                  <div style="font-weight:500">{{ t.title }}</div>
                  <div style="font-size:11px; color: var(--text-secondary)">{{ t.photoId }}</div>
                </td>
                <td>{{ t.style }}</td>
                <td><span class="priority-badge" :class="'priority-' + t.priority">{{ t.priority }}</span></td>
                <td>{{ partnerName(t.partnerId) }}</td>
                <td><span class="status-badge" :class="'status-' + t.status.replace(' ','')"><span class="dot"></span>{{ t.status }}</span></td>
                <td style="font-size:12px; color: var(--text-secondary)">{{ formatDate(t.createdAt) }}</td>
                <td>
                  <router-link :to="'/tickets/' + t.id" class="btn btn-sm btn-ghost">View</router-link>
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
  `,
  setup() {
    const allTickets = ref([]);
    const partners = ref([]);
    const filter = ref('');

    const tickets = computed(() => {
      if (!filter.value) return allTickets.value;
      return allTickets.value.filter(t => t.status === filter.value);
    });

    async function load() {
      allTickets.value = await api('/tickets');
      partners.value = await api('/partners');
    }

    function partnerName(pid) {
      const p = partners.value.find(p => p.id === pid);
      return p ? p.name : pid;
    }

    function formatDate(d) {
      return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    }

    onMounted(load);

    return { tickets, filter, partnerName, formatDate };
  }
};

// ─── Ticket Detail View ──────────────────────────────────────────────────────

const TicketDetailView = {
  template: `
    <div v-if="ticket">
      <div style="margin-bottom:20px">
        <router-link to="/tickets" class="btn btn-sm btn-ghost" style="margin-bottom:12px; display:inline-flex">&larr; Back to Queue</router-link>
        <div class="page-header" style="margin-bottom:0; display:flex; align-items:center; justify-content:space-between">
          <div>
            <h2>{{ ticket.id }} — {{ ticket.title }}</h2>
            <p>Photo ID: {{ ticket.photoId }}</p>
          </div>
          <span class="status-badge" :class="'status-' + ticket.status.replace(' ','')" style="font-size:14px; padding: 6px 18px">
            <span class="dot"></span>{{ ticket.status }}
          </span>
        </div>
      </div>

      <div class="ticket-detail-grid">
        <div>
          <div class="card" style="margin-bottom:20px">
            <div class="card-header"><h3>Description</h3></div>
            <div class="card-body">
              <p style="font-size:14px; line-height:1.7">{{ ticket.description }}</p>
              <p v-if="ticket.notes" style="font-size:13px; color: var(--text-secondary); margin-top:10px; font-style:italic">Note: {{ ticket.notes }}</p>
            </div>
          </div>

          <div class="card" style="margin-bottom:20px">
            <div class="card-header"><h3>Images</h3></div>
            <div class="card-body">
              <div class="ticket-images">
                <img v-for="img in ticket.images" :key="img"
                     :src="API + '/images/' + img"
                     :alt="img"
                     @click="lightboxImg = API + '/images/' + img"
                     loading="lazy" />
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3>Colour Specifications</h3></div>
            <div class="card-body">
              <div style="margin-bottom:12px">
                <div style="font-size:12px; font-weight:600; color: var(--text-secondary); margin-bottom:6px">PANTONE COLOURS</div>
                <div class="color-swatches">
                  <span class="color-swatch" v-for="c in ticket.pantoneColors" :key="c">{{ c }}</span>
                </div>
              </div>
              <div v-if="ticket.aopPattern">
                <div style="font-size:12px; font-weight:600; color: var(--text-secondary); margin-bottom:6px">AOP PATTERN</div>
                <span class="color-swatch">{{ ticket.aopPattern }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="detail-sidebar">
          <div class="card" style="margin-bottom:20px">
            <div class="card-header"><h3>Details</h3></div>
            <div class="card-body">
              <div class="info-row"><span class="label">Style</span><span class="value">{{ ticket.style }}</span></div>
              <div class="info-row"><span class="label">Priority</span><span class="value"><span class="priority-badge" :class="'priority-' + ticket.priority">{{ ticket.priority }}</span></span></div>
              <div class="info-row"><span class="label">Partner</span><span class="value">{{ ticket.partner?.name || '—' }}</span></div>
              <div class="info-row"><span class="label">Partner Status</span><span class="value">{{ ticket.partnerStatus || '—' }}</span></div>
              <div class="info-row"><span class="label">Created By</span><span class="value">{{ ticket.creator?.name || '—' }}</span></div>
              <div class="info-row"><span class="label">Created</span><span class="value">{{ formatDate(ticket.createdAt) }}</span></div>
              <div class="info-row" style="border:none"><span class="label">Updated</span><span class="value">{{ formatDate(ticket.updatedAt) }}</span></div>
            </div>
          </div>

          <div class="card">
            <div class="card-header"><h3>Actions</h3></div>
            <div class="card-body" style="display:flex; flex-direction:column; gap:10px">

              <!-- Operator actions -->
              <button v-if="ticket.status === 'Pending'" class="btn btn-info" @click="sendToPartner" :disabled="loading">
                &#9993; Send to Partner
              </button>

              <!-- Simulate partner actions -->
              <button v-if="ticket.status === 'Sent'" class="btn btn-warning" @click="simulateProgress" :disabled="loading">
                &#9881; Simulate: In Progress
              </button>
              <button v-if="ticket.status === 'In Progress'" class="btn btn-success" @click="simulateComplete" :disabled="loading">
                &#10004; Simulate: Complete
              </button>

              <!-- Manager actions -->
              <template v-if="isManager">
                <button v-if="ticket.status === 'Completed'" class="btn btn-success" @click="approveTicket" :disabled="loading">
                  &#10004; Approve & Store
                </button>
                <button v-if="ticket.status === 'Completed'" class="btn btn-danger" @click="showRejectModal = true" :disabled="loading">
                  &#10006; Reject
                </button>
              </template>
              <div v-if="!isManager && ticket.status === 'Completed'" style="font-size:13px; color: var(--text-secondary); text-align:center; padding:10px; background: var(--bg); border-radius:8px">
                Only managers can approve or reject completed tickets.
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Lightbox -->
      <div v-if="lightboxImg" class="lightbox-overlay" @click="lightboxImg = null">
        <img :src="lightboxImg" />
      </div>

      <!-- Reject Modal -->
      <div v-if="showRejectModal" class="modal-overlay" @click.self="showRejectModal = false">
        <div class="modal">
          <div class="modal-header">
            <h3>Reject Ticket</h3>
            <button class="btn btn-sm btn-ghost" @click="showRejectModal = false">&#10005;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Reason for rejection</label>
              <textarea class="form-control" v-model="rejectReason" placeholder="Explain why this ticket is being rejected..."></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn" @click="showRejectModal = false">Cancel</button>
            <button class="btn btn-danger" @click="rejectTicket">Reject Ticket</button>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="empty-state">
      <div class="icon">&#9203;</div>
      <h3>Loading ticket...</h3>
    </div>
  `,
  setup() {
    const route = useRoute();
    const router = useRouter();
    const ticket = ref(null);
    const loading = ref(false);
    const lightboxImg = ref(null);
    const showRejectModal = ref(false);
    const rejectReason = ref('');

    const isManager = computed(() => store.currentUser.role === 'manager');

    async function load() {
      ticket.value = await api(`/tickets/${route.params.id}`);
    }

    async function sendToPartner() {
      loading.value = true;
      const res = await api(`/tickets/${ticket.value.id}/send`, { method: 'POST' });
      showToast(res.message);
      await load();
      loading.value = false;
    }

    async function simulateProgress() {
      loading.value = true;
      const res = await api(`/tickets/${ticket.value.id}/simulate-progress`, { method: 'POST' });
      showToast(res.message);
      await load();
      loading.value = false;
    }

    async function simulateComplete() {
      loading.value = true;
      const res = await api(`/tickets/${ticket.value.id}/simulate-complete`, { method: 'POST' });
      showToast(res.message);
      await load();
      loading.value = false;
    }

    async function approveTicket() {
      loading.value = true;
      const res = await api(`/tickets/${ticket.value.id}/approve`, { method: 'POST' });
      showToast(res.message || 'Ticket approved!');
      await load();
      loading.value = false;
    }

    async function rejectTicket() {
      loading.value = true;
      const res = await api(`/tickets/${ticket.value.id}/reject`, {
        method: 'POST',
        body: { reason: rejectReason.value },
      });
      showRejectModal.value = false;
      showToast(res.message || 'Ticket rejected', 'error');
      await load();
      loading.value = false;
    }

    function formatDate(d) {
      return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    onMounted(load);
    watch(() => route.params.id, load);

    return { ticket, loading, lightboxImg, showRejectModal, rejectReason, isManager, sendToPartner, simulateProgress, simulateComplete, approveTicket, rejectTicket, formatDate, store, API };
  }
};

// ─── Create Ticket View ──────────────────────────────────────────────────────

const CreateTicketView = {
  template: `
    <div>
      <div class="page-header">
        <h2>Create Recolour Ticket</h2>
        <p>Submit a new recolour request to a partner</p>
      </div>

      <div class="card">
        <div class="card-body">
          <form @submit.prevent="submit">
            <div class="form-row">
              <div class="form-group">
                <label>Photo ID</label>
                <input class="form-control" v-model="form.photoId" placeholder="e.g. PHOTO-2024-005" required />
              </div>
              <div class="form-group">
                <label>Title</label>
                <input class="form-control" v-model="form.title" placeholder="Brief title for the recolour request" required />
              </div>
            </div>

            <div class="form-group">
              <label>Description</label>
              <textarea class="form-control" v-model="form.description" placeholder="Describe the recolour instructions in detail..." required></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Style</label>
                <select class="form-control" v-model="form.style">
                  <option value="">Select style...</option>
                  <option>Casual Wear</option>
                  <option>Streetwear</option>
                  <option>Formal</option>
                  <option>Activewear</option>
                  <option>Outerwear</option>
                </select>
              </div>
              <div class="form-group">
                <label>Priority</label>
                <select class="form-control" v-model="form.priority">
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Assign to Partner</label>
                <select class="form-control" v-model="form.partnerId">
                  <option v-for="p in partners" :key="p.id" :value="p.id">{{ p.name }} — {{ p.specialty }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>AOP Pattern</label>
                <input class="form-control" v-model="form.aopPattern" placeholder="e.g. Block Libre, White Dots" />
              </div>
            </div>

            <div class="form-group">
              <label>Pantone Colours (comma-separated)</label>
              <input class="form-control" v-model="pantoneInput" placeholder="e.g. Granita (Solid), Fuchsia Fedora" />
            </div>

            <div class="form-group">
              <label>Notes</label>
              <textarea class="form-control" v-model="form.notes" placeholder="Any additional notes for the partner..." style="min-height:60px"></textarea>
            </div>

            <div style="display:flex; gap:12px; justify-content: flex-end; margin-top:8px">
              <router-link to="/tickets" class="btn">Cancel</router-link>
              <button type="submit" class="btn btn-primary" :disabled="submitting">
                {{ submitting ? 'Creating...' : 'Create Ticket' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  setup() {
    const router = useRouter();
    const partners = ref([]);
    const submitting = ref(false);
    const pantoneInput = ref('');

    const form = reactive({
      photoId: '',
      title: '',
      description: '',
      style: '',
      priority: 'Medium',
      partnerId: 'p1',
      aopPattern: '',
      notes: '',
    });

    onMounted(async () => {
      partners.value = await api('/partners');
    });

    async function submit() {
      submitting.value = true;
      const body = {
        ...form,
        pantoneColors: pantoneInput.value.split(',').map(s => s.trim()).filter(Boolean),
      };
      const res = await api('/tickets', { method: 'POST', body });
      showToast(`Ticket ${res.id} created successfully!`);
      router.push('/tickets/' + res.id);
      submitting.value = false;
    }

    return { form, pantoneInput, partners, submitting, submit };
  }
};

// ─── Approved Photos View ────────────────────────────────────────────────────

const ApprovedView = {
  template: `
    <div>
      <div class="page-header">
        <h2>Approved Photos Library</h2>
        <p>All approved recoloured photos ready for production</p>
      </div>

      <div v-if="photos.length" class="approved-grid">
        <div class="card approved-card" v-for="p in photos" :key="p.id">
          <div class="thumb-strip">
            <img v-for="img in p.images.slice(0,4)" :key="img" :src="API + '/images/' + img" loading="lazy" />
          </div>
          <div class="approved-info">
            <div class="approved-title">{{ p.title }}</div>
            <div class="color-swatches" style="margin-top:6px">
              <span class="color-swatch" v-for="c in p.pantoneColors" :key="c">{{ c }}</span>
              <span class="color-swatch" v-if="p.aopPattern" style="background:#eef2ff">{{ p.aopPattern }}</span>
            </div>
            <div style="margin-top:12px; display:flex; justify-content:space-between; font-size:12px; color: var(--text-secondary)">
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
  `,
  setup() {
    const photos = ref([]);

    onMounted(async () => {
      photos.value = await api('/approved');
    });

    function formatDate(d) {
      return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    return { photos, formatDate, API };
  }
};

// ─── Partners View ───────────────────────────────────────────────────────────

const PartnersView = {
  template: `
    <div>
      <div class="page-header">
        <h2>Partner Overview</h2>
        <p>Recolour partners and their current workload</p>
      </div>

      <div class="partner-grid">
        <div class="card partner-card" v-for="p in partners" :key="p.id">
          <div class="partner-name">{{ p.name }}</div>
          <div class="partner-specialty">{{ p.specialty }}</div>
          <div style="font-size:13px; color: var(--text-secondary); margin-bottom:16px">
            Avg turnaround: <strong>{{ p.avgTurnaround }}</strong>
          </div>
          <div class="partner-stats">
            <div class="partner-stat">
              <div class="stat-val" style="color: var(--info)">{{ p.activeTickets }}</div>
              <div class="stat-label">Active</div>
            </div>
            <div class="partner-stat">
              <div class="stat-val" style="color: var(--success)">{{ p.completedTickets }}</div>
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
  `,
  setup() {
    const partners = ref([]);
    onMounted(async () => {
      partners.value = await api('/partners');
    });
    return { partners };
  }
};

// ─── Router ──────────────────────────────────────────────────────────────────

const routes = [
  { path: '/', component: DashboardView },
  { path: '/tickets', component: TicketQueueView },
  { path: '/tickets/:id', component: TicketDetailView },
  { path: '/create', component: CreateTicketView },
  { path: '/approved', component: ApprovedView },
  { path: '/partners', component: PartnersView },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

// ─── App ─────────────────────────────────────────────────────────────────────

const App = {
  components: { Sidebar, ToastContainer },
  template: `
    <Sidebar />
    <main class="main-content">
      <router-view />
    </main>
    <ToastContainer />
  `,
  setup() {
    onMounted(async () => {
      store.users = await api('/users');
    });
  }
};

const app = createApp(App);
app.use(router);
app.mount('#app');
