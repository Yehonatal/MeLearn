<script setup>
import { ref } from 'vue'

defineProps({
  schedules: {
    type: Array,
    required: true
  },
  selectedScheduleId: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['select', 'upload', 'delete'])

const fileInput = ref(null)

const triggerFileInput = () => {
  fileInput.value.click()
}

const handleFileChange = (event) => {
  emit('upload', event)
  if (fileInput.value) {
    fileInput.value.value = '' // Clear input
  }
}
</script>

<template>
  <aside class="w-full lg:w-64 flex-shrink-0 bg-[var(--bg-sidebar)] border-b lg:border-b-0 lg:border-r border-[var(--border)] flex flex-col h-auto lg:h-screen lg:sticky lg:top-0">
    <!-- Brand Header -->
    <div class="h-16 flex items-center px-6 border-b border-[var(--border)] gap-3 bg-[var(--bg-sidebar)]">
      <img src="/logo.png" alt="MeLearn Logo" class="h-6 w-auto object-contain flex-shrink-0" />
      <span class="font-bold tracking-tight text-sm text-[var(--text-primary)]">MeLearn</span>
    </div>

    <!-- Scrollable Lists -->
    <div class="flex-grow overflow-y-auto p-4 space-y-4 bg-[var(--bg-sidebar)]">
      <div class="flex items-center justify-between px-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
        <span>Schedules</span>
        <span class="bg-[var(--surface-0)] border border-[var(--border)] text-[var(--text-secondary)] px-1.5 py-0.5 text-[9px] font-bold">
          {{ schedules.length }}
        </span>
      </div>

      <!-- Schedule List -->
      <div class="space-y-1">
        <div 
          v-for="schedule in schedules" 
          :key="schedule.fileName"
          class="group flex items-center justify-between rounded-none p-3 transition-all duration-150 cursor-pointer border-l-2"
          :class="schedule.fileName === selectedScheduleId 
            ? 'bg-[var(--surface-0)] text-[var(--text-accent)] border-[var(--text-accent)] font-semibold' 
            : 'text-[var(--text-secondary)] border-transparent hover:bg-[var(--surface-0)] hover:text-[var(--text-primary)]'"
          @click="emit('select', schedule.fileName)"
        >
          <div class="flex flex-col min-w-0 flex-1">
            <span class="text-xs truncate block pr-2 font-medium">
              {{ schedule.title }}
            </span>
            <div class="flex items-center gap-2 mt-2">
              <!-- Flat Mini Progress Bar -->
              <div class="h-1 flex-1 bg-[var(--surface-1)] border border-[var(--border)] rounded-none overflow-hidden max-w-[80px]">
                <div 
                  class="h-full bg-[var(--text-primary)] transition-all duration-300"
                  :style="{ width: `${schedule.progress}%` }"
                ></div>
              </div>
              <span class="text-[9px] text-[var(--text-muted)] font-bold font-mono">{{ schedule.progress }}%</span>
            </div>
          </div>

          <!-- Actions -->
          <button 
            v-if="schedule.isCustom"
            class="text-[var(--text-muted)] hover:text-[var(--text-danger)] p-1 rounded-none border border-transparent hover:border-[var(--border)] hover:bg-white transition-all duration-150 ml-1 opacity-0 group-hover:opacity-100 focus:opacity-100"
            title="Delete schedule"
            @click.stop="emit('delete', schedule.fileName)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              <line x1="10" y1="11" x2="10" y2="17"/>
              <line x1="14" y1="11" x2="14" y2="17"/>
            </svg>
          </button>
        </div>

        <div v-if="schedules.length === 0" class="text-center py-6 text-[11px] text-[var(--text-muted)] border border-dashed border-[var(--border)]">
          No schedules loaded.
        </div>
      </div>
    </div>

    <!-- Upload Section -->
    <div class="p-4 border-t border-[var(--border)] bg-[var(--bg-sidebar)]">
      <input 
        ref="fileInput"
        type="file" 
        accept=".html" 
        class="hidden" 
        @change="handleFileChange" 
      />
      <button 
        class="w-full border border-dashed border-[var(--border-strong)] hover:border-[var(--border-accent)] hover:bg-[var(--surface-0)] text-[var(--text-secondary)] hover:text-[var(--text-accent)] rounded-none p-3 text-xs flex flex-col items-center justify-center gap-1.5 transition-all duration-150 font-medium"
        @click="triggerFileInput"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
        </svg>
        <span>Import Schedule (.html)</span>
      </button>
    </div>
  </aside>
</template>
