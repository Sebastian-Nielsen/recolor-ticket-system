<script setup lang="ts">
import { ref, reactive, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { usePartnersQuery } from '../composables/usePartnersQuery';
import { useCreateTicketMutation, useUploadImagesMutation } from '../composables/useTicketsQuery';
import { useToastStore } from '../stores/toast';
import type { Priority } from '../../../shared/types';

const router = useRouter();
const toast = useToastStore();

const { data: partners } = usePartnersQuery();
const createMutation = useCreateTicketMutation();
const uploadMutation = useUploadImagesMutation();

const pantoneInput = ref('');

// Image upload state
const selectedFiles = ref<File[]>([]);
const previewUrls = ref<string[]>([]);
const fileInput = ref<HTMLInputElement | null>(null);
const descriptionRef = ref<HTMLTextAreaElement | null>(null);

// Stable image IDs (never recycle when images are removed)
const imageIds = ref<number[]>([]);
let nextImageId = 1;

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

function triggerFileInput() {
  fileInput.value?.click();
}

function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement;
  if (!input.files) return;

  const newFiles = Array.from(input.files);
  const remaining = 4 - selectedFiles.value.length;
  const filesToAdd = newFiles.slice(0, remaining);

  for (const file of filesToAdd) {
    selectedFiles.value.push(file);
    previewUrls.value.push(URL.createObjectURL(file));
    imageIds.value.push(nextImageId++);
  }

  // Reset input so re-selecting the same file works
  input.value = '';
}

function removeImage(index: number) {
  const url = previewUrls.value[index];
  if (url) URL.revokeObjectURL(url);
  selectedFiles.value.splice(index, 1);
  previewUrls.value.splice(index, 1);
  imageIds.value.splice(index, 1);
}

function insertImageRef(index: number) {
  const textarea = descriptionRef.value;
  if (!textarea) return;

  const tag = `[IMG-${imageIds.value[index]}]`;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;

  form.description =
    form.description.substring(0, start) +
    tag +
    form.description.substring(end);

  nextTick(() => {
    const newPos = start + tag.length;
    textarea.focus();
    textarea.setSelectionRange(newPos, newPos);
  });
}

function remapImageRefs(description: string): string {
  // Build a map from stable ID → 1-based sequential position
  let result = description;
  imageIds.value.forEach((stableId, index) => {
    const regex = new RegExp(`\\[IMG-${stableId}\\]`, 'g');
    // Use a temporary placeholder to avoid collisions
    result = result.replace(regex, `__IMG_PLACEHOLDER_${index + 1}__`);
  });
  // Replace placeholders with final sequential IDs
  imageIds.value.forEach((_stableId, index) => {
    result = result.replaceAll(`__IMG_PLACEHOLDER_${index + 1}__`, `[IMG-${index + 1}]`);
  });
  return result;
}

async function submit() {
  let imageUrls: string[] = [];

  // Upload images first if any
  if (selectedFiles.value.length > 0) {
    try {
      imageUrls = await uploadMutation.mutateAsync(selectedFiles.value);
    } catch (err: any) {
      toast.show(err.message || 'Image upload failed', 'error');
      return;
    }
  }

  const data = {
    ...form,
    description: remapImageRefs(form.description),
    images: imageUrls,
    pantoneColors: pantoneInput.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  };

  try {
    const res = await createMutation.mutateAsync(data);
    toast.show(`Ticket ${res.id} created successfully!`);
    router.push(`/tickets/${res.id}`);
  } catch (err: any) {
    toast.show(err.message || 'Failed to create ticket', 'error');
  }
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
            <textarea
              ref="descriptionRef"
              class="form-control"
              v-model="form.description"
              placeholder="Describe the recolour instructions in detail..."
              required
            ></textarea>
            <div v-if="selectedFiles.length" class="form-hint">
              <strong>Tip:</strong> Reference images by typing
              <code class="image-ref-code">[IMG-1]</code>
              <code v-if="selectedFiles.length > 1" class="image-ref-code">[IMG-2]</code>
              in your description, or click the badge on a thumbnail to insert it.
            </div>
          </div>

          <!-- Image Upload -->
          <div class="form-group">
            <label>Reference Images (max 4)</label>
            <input
              ref="fileInput"
              type="file"
              accept="image/*"
              multiple
              style="display: none"
              @change="handleFileSelect"
            />
            <div
              v-if="selectedFiles.length < 4"
              class="file-upload-area"
              @click="triggerFileInput"
            >
              <div class="file-upload-icon">&#128247;</div>
              <div class="file-upload-text">Click to browse images</div>
              <div class="file-upload-hint">PNG, JPG up to 10MB each &middot; {{ 4 - selectedFiles.length }} remaining</div>
            </div>
            <div v-if="previewUrls.length" class="image-preview-grid">
              <div v-for="(url, i) in previewUrls" :key="imageIds[i]" class="image-preview-item">
                <img :src="url" :alt="selectedFiles[i]?.name" />
                <span class="image-id-badge" @click.stop="insertImageRef(i)">[IMG-{{ imageIds[i] }}]</span>
                <button type="button" class="image-preview-remove" @click="removeImage(i)">&#10005;</button>
              </div>
            </div>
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
                <option v-for="p in partners" :key="p.id" :value="p.id">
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
            <button
              type="submit"
              class="btn btn-primary"
              :disabled="uploadMutation.isPending.value || createMutation.isPending.value"
            >
              {{ uploadMutation.isPending.value ? 'Uploading images...' : createMutation.isPending.value ? 'Creating...' : 'Create Ticket' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
