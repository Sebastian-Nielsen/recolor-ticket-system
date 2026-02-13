<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useTicketStore } from '../stores/tickets';
import { useToastStore } from '../stores/toast';
import type { Priority } from '../../../shared/types';

const router = useRouter();
const store = useTicketStore();
const toast = useToastStore();

const submitting = ref(false);
const pantoneInput = ref('');

interface TicketForm {
  photoId: string;
  title: string;
  description: string;
  style: string;
  priority: Priority;
  partnerId: string;
  aopPattern: string;
  notes: string;
}

const form = reactive<TicketForm>({
  photoId: '',
  title: '',
  description: '',
  style: '',
  priority: 'Medium',
  partnerId: 'p1',
  aopPattern: '',
  notes: '',
});

const styles = ['Casual Wear', 'Streetwear', 'Formal', 'Activewear', 'Outerwear'];

onMounted(async () => {
  await store.fetchPartners();
});

async function submit() {
  submitting.value = true;
  const data = {
    ...form,
    pantoneColors: pantoneInput.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  };
  const res = await store.createTicket(data);
  toast.show(`Ticket ${res.id} created successfully!`);
  router.push(`/tickets/${res.id}`);
  submitting.value = false;
}
</script>

<template>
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
                <option v-for="s in styles" :key="s" :value="s">{{ s }}</option>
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
                <option v-for="p in store.partners" :key="p.id" :value="p.id">
                  {{ p.name }} — {{ p.specialty }}
                </option>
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
            <textarea
              class="form-control"
              v-model="form.notes"
              placeholder="Any additional notes for the partner..."
              style="min-height: 60px"
            ></textarea>
          </div>

          <div class="form-actions">
            <router-link to="/tickets" class="btn">Cancel</router-link>
            <button type="submit" class="btn btn-primary" :disabled="submitting">
              {{ submitting ? 'Creating...' : 'Create Ticket' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
