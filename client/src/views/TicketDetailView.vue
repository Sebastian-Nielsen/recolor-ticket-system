<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import {
  useTicketQuery,
  useSendToPartnerMutation,
  useSimulateProgressMutation,
  useSimulateCompleteMutation,
  useApproveTicketMutation,
  useRejectTicketMutation,
} from '../composables/useTicketsQuery';
import StatusBadge from '../components/StatusBadge.vue';
import PriorityBadge from '../components/PriorityBadge.vue';
import ImageLightbox from '../components/ImageLightbox.vue';

const route = useRoute();
const auth = useAuthStore();
const toast = useToastStore();

const ticketId = computed(() => route.params.id as string);
const { data: ticket, isLoading } = useTicketQuery(ticketId);

const sendMutation = useSendToPartnerMutation();
const progressMutation = useSimulateProgressMutation();
const completeMutation = useSimulateCompleteMutation();
const approveMutation = useApproveTicketMutation();
const rejectMutation = useRejectTicketMutation();

const lightboxSrc = ref<string | null>(null);
const showRejectModal = ref(false);
const rejectReason = ref('');

const isManager = computed(() => auth.isManager);
const actionLoading = computed(() =>
  sendMutation.isPending.value ||
  progressMutation.isPending.value ||
  completeMutation.isPending.value ||
  approveMutation.isPending.value ||
  rejectMutation.isPending.value
);

async function sendToPartner() {
  if (!ticket.value) return;
  const res = await sendMutation.mutateAsync(ticket.value.id);
  toast.show(res.message);
}

async function simulateProgress() {
  if (!ticket.value) return;
  const res = await progressMutation.mutateAsync(ticket.value.id);
  toast.show(res.message);
}

async function simulateComplete() {
  if (!ticket.value) return;
  const res = await completeMutation.mutateAsync(ticket.value.id);
  toast.show(res.message);
}

async function approve() {
  if (!ticket.value) return;
  const res = await approveMutation.mutateAsync(ticket.value.id);
  toast.show(res.message || 'Ticket approved!');
}

async function reject() {
  if (!ticket.value) return;
  const res = await rejectMutation.mutateAsync({ id: ticket.value.id, reason: rejectReason.value });
  showRejectModal.value = false;
  toast.show(res.message || 'Ticket rejected', 'error');
}

function resolveImageUrl(img: string) {
  return img.startsWith('http') ? img : `/api/images/${img}`;
}

function formatDate(d: string | undefined) {
  if (!d) return '\u2014';
  return new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
</script>

<template>
  <div v-if="isLoading" class="empty-state">
    <div class="icon">&#9203;</div>
    <h3>Loading ticket...</h3>
  </div>

  <div v-else-if="ticket">
    <!-- Back link & header -->
    <div style="margin-bottom: 20px">
      <router-link to="/tickets" class="btn btn-sm btn-ghost" style="margin-bottom: 12px; display: inline-flex">
        &larr; Back to Queue
      </router-link>
      <div class="page-header" style="margin-bottom: 0; display: flex; align-items: center; justify-content: space-between">
        <div>
          <h2>{{ ticket.id }} &mdash; {{ ticket.title }}</h2>
          <p>Photo ID: {{ ticket.photoId }}</p>
        </div>
        <StatusBadge :status="ticket.status" class="large-badge" />
      </div>
    </div>

    <div class="ticket-detail-grid">
      <!-- Main column -->
      <div>
        <!-- Description -->
        <div class="card" style="margin-bottom: 20px">
          <div class="card-header"><h3>Description</h3></div>
          <div class="card-body">
            <p class="description-text">{{ ticket.description }}</p>
            <p v-if="ticket.notes" class="notes-text">Note: {{ ticket.notes }}</p>
          </div>
        </div>

        <!-- Images -->
        <div class="card" style="margin-bottom: 20px">
          <div class="card-header"><h3>Images</h3></div>
          <div class="card-body">
            <div class="ticket-images">
              <div v-for="(img, i) in ticket.images" :key="img" class="ticket-image-wrapper">
                <img
                  :src="resolveImageUrl(img)"
                  :alt="img"
                  loading="lazy"
                  @click="lightboxSrc = resolveImageUrl(img)"
                />
                <span class="image-id-badge">[IMG-{{ i + 1 }}]</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Colour specs -->
        <div class="card">
          <div class="card-header"><h3>Colour Specifications</h3></div>
          <div class="card-body">
            <div style="margin-bottom: 12px">
              <div class="spec-label">PANTONE COLOURS</div>
              <div class="color-swatches">
                <span v-for="c in ticket.pantoneColors" :key="c" class="color-swatch">{{ c }}</span>
              </div>
            </div>
            <div v-if="ticket.aopPattern">
              <div class="spec-label">AOP PATTERN</div>
              <span class="color-swatch">{{ ticket.aopPattern }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="detail-sidebar">
        <div class="card" style="margin-bottom: 20px">
          <div class="card-header"><h3>Details</h3></div>
          <div class="card-body">
            <div class="info-row"><span class="label">Style</span><span class="value">{{ ticket.style }}</span></div>
            <div class="info-row">
              <span class="label">Priority</span>
              <span class="value"><PriorityBadge :priority="ticket.priority" /></span>
            </div>
            <div class="info-row"><span class="label">Partner</span><span class="value">{{ ticket.partner?.name || '\u2014' }}</span></div>
            <div class="info-row"><span class="label">Partner Status</span><span class="value">{{ ticket.partnerStatus || '\u2014' }}</span></div>
            <div class="info-row"><span class="label">Created By</span><span class="value">{{ ticket.creator?.name || '\u2014' }}</span></div>
            <div class="info-row"><span class="label">Created</span><span class="value">{{ formatDate(ticket.createdAt) }}</span></div>
            <div class="info-row" style="border: none"><span class="label">Updated</span><span class="value">{{ formatDate(ticket.updatedAt) }}</span></div>
          </div>
        </div>

        <!-- Actions -->
        <div class="card">
          <div class="card-header"><h3>Actions</h3></div>
          <div class="card-body actions-column">
            <button v-if="ticket.status === 'Pending'" class="btn btn-info" @click="sendToPartner" :disabled="actionLoading">
              &#9993; Send to Partner
            </button>

            <button v-if="ticket.status === 'Sent'" class="btn btn-warning" @click="simulateProgress" :disabled="actionLoading">
              &#9881; Simulate: In Progress
            </button>

            <button v-if="ticket.status === 'In Progress'" class="btn btn-success" @click="simulateComplete" :disabled="actionLoading">
              &#10004; Simulate: Complete
            </button>

            <template v-if="isManager">
              <button v-if="ticket.status === 'Completed'" class="btn btn-success" @click="approve" :disabled="actionLoading">
                &#10004; Approve &amp; Store
              </button>
              <button v-if="ticket.status === 'Completed'" class="btn btn-danger" @click="showRejectModal = true" :disabled="actionLoading">
                &#10006; Reject
              </button>
            </template>

            <div v-if="!isManager && ticket.status === 'Completed'" class="role-notice">
              Only managers can approve or reject completed tickets. Switch to a manager account to proceed.
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Lightbox -->
    <ImageLightbox :src="lightboxSrc" @close="lightboxSrc = null" />

    <!-- Reject Modal -->
    <Teleport to="body">
      <div v-if="showRejectModal" class="modal-overlay" @click.self="showRejectModal = false">
        <div class="modal">
          <div class="modal-header">
            <h3>Reject Ticket</h3>
            <button class="btn btn-sm btn-ghost" @click="showRejectModal = false">&#10005;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Reason for rejection</label>
              <textarea
                class="form-control"
                v-model="rejectReason"
                placeholder="Explain why this ticket is being rejected..."
              ></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn" @click="showRejectModal = false">Cancel</button>
            <button class="btn btn-danger" @click="reject">Reject Ticket</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>

  <div v-else class="empty-state">
    <div class="icon">&#9203;</div>
    <h3>Ticket not found</h3>
  </div>
</template>
