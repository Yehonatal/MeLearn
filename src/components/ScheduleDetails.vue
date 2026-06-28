<script setup>
import { computed } from 'vue'
import StatsCard from './StatsCard.vue'

const props = defineProps({
  schedule: {
    type: Object,
    required: true
  },
  checked: {
    type: Object,
    required: true
  },
  selectedWeekIndex: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['toggle-item', 'change-week', 'reset-progress'])

// Get the active week data
const activeWeek = computed(() => {
  if (!props.schedule || !props.schedule.weeks) return null
  return props.schedule.weeks[props.selectedWeekIndex] || null
})

// Calculate completion statistics for a given week
const getWeekTotalItems = (weekIndex) => {
  const w = props.schedule?.weeks?.[weekIndex]
  if (!w || !w.sections) return 0
  return w.sections.reduce((acc, s) => acc + (s.items ? s.items.length : 0), 0)
}

const getWeekDoneItems = (weekIndex) => {
  const w = props.schedule?.weeks?.[weekIndex]
  if (!w || !w.sections) return 0
  let count = 0
  w.sections.forEach((s, si) => {
    if (s.items) {
      s.items.forEach((_, ii) => {
        if (props.checked[`${weekIndex}-${si}-${ii}`]) {
          count++
        }
      })
    }
  })
  return count
}

const getWeekProgress = (weekIndex) => {
  const total = getWeekTotalItems(weekIndex)
  if (total === 0) return 0
  const done = getWeekDoneItems(weekIndex)
  return Math.round((done / total) * 100)
}

// Compute hours dynamically based on current week data
const hoursStats = computed(() => {
  const w = activeWeek.value
  if (!w) return { weekday: '20h', weekend: '20h', total: '40h' }
  
  let weekdayHours = 0
  let weekendHours = 0
  
  if (w.weekdaySchedule) {
    w.weekdaySchedule.forEach(d => {
      const match = d.time ? d.time.match(/(\d+(?:\.\d+)?)/) : null
      if (match) {
        weekdayHours += parseFloat(match[1])
      }
    })
  }
  
  if (w.weekendSchedule) {
    w.weekendSchedule.forEach(b => {
      const rangeMatch = b.block ? b.block.match(/(\d+)\s*[–-]\s*(\d+)/) : null
      if (rangeMatch) {
        const start = parseFloat(rangeMatch[1])
        const end = parseFloat(rangeMatch[2])
        weekendHours += (end - start)
      }
    })
  }
  
  // Fallbacks if not computed correctly:
  if (weekdayHours === 0) weekdayHours = 20
  if (weekendHours === 0) weekendHours = 20
  
  return {
    weekday: `${weekdayHours}h`,
    weekend: `${weekendHours}h`,
    total: `${weekdayHours + weekendHours}h`
  }
})

const activeWeekProgress = computed(() => getWeekProgress(props.selectedWeekIndex))
const activeWeekDone = computed(() => getWeekDoneItems(props.selectedWeekIndex))
const activeWeekTotal = computed(() => getWeekTotalItems(props.selectedWeekIndex))

// Formats a key for items checked state lookup
const itemKey = (sectionIndex, itemIndex) => {
  return `${props.selectedWeekIndex}-${sectionIndex}-${itemIndex}`
}

const handleToggle = (sectionIndex, itemIndex) => {
  emit('toggle-item', props.selectedWeekIndex, sectionIndex, itemIndex)
}
</script>

<template>
  <div v-if="schedule" class="flex-grow p-6 md:p-8 max-w-4xl mx-auto w-full space-y-6">
    <!-- Header Block -->
    <div class="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
      <div>
        <h1 class="text-lg md:text-xl font-bold tracking-tight text-[var(--text-primary)]">
          {{ schedule.title }}
        </h1>
        <p class="text-xs text-[var(--text-muted)] mt-1 font-sans">
          Interactive Study Planner & Tracker
        </p>
      </div>
      <button 
        class="self-start text-[11px] font-semibold border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-accent)] hover:border-[var(--border-accent)] hover:bg-[var(--bg-accent)] rounded-none px-3 py-1.5 flex items-center gap-1.5 transition-all duration-150"
        @click="emit('reset-progress')"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
          <path d="M16 3h5v5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
          <path d="M8 21H3v-5"/>
        </svg>
        <span>Reset Progress</span>
      </button>
    </div>

    <!-- Weeks Horizontal Scroll/Tabs - Classic Underlined Tabs -->
    <div class="border-b border-[var(--border)]">
      <div class="flex gap-6 overflow-x-auto no-scrollbar -mb-[1px]">
        <button
          v-for="(w, idx) in schedule.weeks"
          :key="idx"
          class="flex-shrink-0 text-xs pb-3 pt-1 border-b-2 transition-all duration-150 font-medium cursor-pointer"
          :class="idx === selectedWeekIndex
            ? 'border-[var(--text-primary)] text-[var(--text-primary)] font-bold'
            : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'"
          @click="emit('change-week', idx)"
        >
          Week {{ idx * 2 + 1 }}–{{ idx * 2 + 2 }}
          <span 
            v-if="getWeekProgress(idx) > 0" 
            class="ml-1.5 text-[9px] bg-[var(--surface-0)] border border-[var(--border)] text-[var(--text-secondary)] px-1 py-0.2 font-mono font-bold"
          >
            {{ getWeekProgress(idx) }}%
          </span>
        </button>
      </div>
    </div>

    <!-- Active Week Details -->
    <div v-if="activeWeek" class="space-y-6">
      <div class="flex items-center justify-between gap-4 bg-[var(--surface-0)] border border-[var(--border)] p-4 rounded-none">
        <div class="min-w-0">
          <div class="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            {{ activeWeek.title }}
          </div>
          <div class="text-xs text-[var(--text-secondary)] mt-1 font-sans leading-relaxed">
            {{ activeWeek.subtitle }}
          </div>
        </div>
        <div 
          v-if="activeWeek.badge"
          class="text-[9px] font-bold border border-[var(--border-strong)] px-2.5 py-0.5 rounded-none uppercase tracking-widest whitespace-nowrap bg-white self-center text-[var(--text-primary)]"
        >
          {{ activeWeek.badge }}
        </div>
      </div>

      <!-- Hours cards grid -->
      <div class="grid grid-cols-3 gap-3 md:gap-4">
        <StatsCard 
          :value="hoursStats.weekday" 
          label="weekday study" 
        />
        <StatsCard 
          :value="hoursStats.weekend" 
          label="weekend study" 
        />
        <StatsCard 
          :value="hoursStats.total" 
          label="target / week" 
        />
      </div>

      <!-- Progress bar - Sharp and clean -->
      <div class="space-y-1.5">
        <div class="flex items-center justify-between text-xs font-semibold">
          <span class="text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">Checklist Progress</span>
          <span class="text-[var(--text-primary)] font-bold font-mono">{{ activeWeekProgress }}%</span>
        </div>
        <div class="h-2 bg-[var(--surface-0)] border border-[var(--border)] rounded-none overflow-hidden">
          <div 
            class="h-full bg-[var(--text-primary)] transition-all duration-500 ease-out"
            :style="{ width: `${activeWeekProgress}%` }"
          ></div>
        </div>
      </div>

      <!-- Weekday / Weekend Schedules Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Weekday Schedule Card -->
        <div v-if="activeWeek.weekdaySchedule" class="bg-[var(--bg-card)] border border-[var(--border)] rounded-none p-5 shadow-none space-y-4">
          <div class="flex items-center gap-2 border-b border-[var(--border)] pb-2.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="flex-shrink-0 text-[var(--text-muted)]">
              <rect x="3" y="4" width="18" height="18" rx="0" ry="0"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <h3 class="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Weekday Blocks
            </h3>
          </div>
          
          <div class="space-y-4 font-sans text-xs">
            <div v-for="day in activeWeek.weekdaySchedule" :key="day.day" class="space-y-1.5">
              <div class="font-bold text-[var(--text-primary)] flex items-center justify-between border-b border-[var(--surface-0)] pb-1">
                <span>{{ day.day }}</span>
                <span class="text-[10px] text-[var(--text-muted)] font-mono font-medium">{{ day.time }}</span>
              </div>
              <div class="space-y-1 pl-2.5 border-l border-[var(--border)]">
                <div v-for="(block, bIdx) in day.blocks" :key="bIdx" class="flex justify-between items-start gap-4 py-0.5">
                  <span class="text-[9px] font-mono text-[var(--text-muted)] font-bold whitespace-nowrap pt-0.5">{{ block.time }}</span>
                  <span class="text-[var(--text-secondary)] text-right leading-normal">{{ block.task }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Weekend Schedule Card -->
        <div v-if="activeWeek.weekendSchedule" class="bg-[var(--bg-card)] border border-[var(--border)] rounded-none p-5 shadow-none space-y-4">
          <div class="flex items-center gap-2 border-b border-[var(--border)] pb-2.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="flex-shrink-0 text-[var(--text-muted)]">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
            <h3 class="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Weekend Blocks
            </h3>
          </div>

          <div class="space-y-2 font-sans text-xs">
            <div 
              v-for="(block, bIdx) in activeWeek.weekendSchedule" 
              :key="bIdx" 
              class="flex justify-between items-start gap-4 py-2 border-b border-[var(--surface-0)] last:border-b-0"
            >
              <span class="text-[9px] font-mono text-[var(--text-muted)] font-bold whitespace-nowrap">{{ block.block }}</span>
              <span class="text-[var(--text-secondary)] text-right leading-normal">{{ block.task }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Divider -->
      <div class="h-[1px] bg-[var(--border)] my-6"></div>

      <!-- Checklist Sections -->
      <div class="space-y-6">
        <div v-for="(section, sIdx) in activeWeek.sections" :key="sIdx" class="space-y-2">
          <div class="flex items-center gap-2 pb-1 border-b border-[var(--border)]">
            <h3 class="text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
              {{ section.label }}
            </h3>
            <span 
              v-if="section.tag" 
              class="text-[8px] font-bold border border-[var(--border)] px-1.5 py-0.5 rounded-none uppercase tracking-wider bg-[var(--surface-0)] text-[var(--text-secondary)]"
            >
              {{ section.tag.label }}
            </span>
          </div>

          <!-- Checklist Items -->
          <div class="space-y-1">
            <div
              v-for="(item, iIdx) in section.items"
              :key="iIdx"
              class="flex items-start gap-3 rounded-none border border-[var(--border)] p-3.5 cursor-pointer select-none transition-all duration-150 bg-[var(--bg-card)] hover:bg-[var(--surface-0)]"
              :class="checked[itemKey(sIdx, iIdx)] ? 'bg-[var(--surface-0)] border-[var(--border)] opacity-60' : 'hover:border-[var(--border-strong)]'"
              @click="handleToggle(sIdx, iIdx)"
            >
              <!-- Checkbox - Sharp box -->
              <div 
                class="w-4 h-4 rounded-none border flex items-center justify-center flex-shrink-0 mt-0.5 transition-all duration-150"
                :class="checked[itemKey(sIdx, iIdx)]
                  ? 'bg-[var(--text-primary)] border-[var(--text-primary)] text-white'
                  : 'border-[var(--border-strong)] bg-[var(--bg-card)]'"
              >
                <svg v-if="checked[itemKey(sIdx, iIdx)]" xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>

              <!-- Item text -->
              <div class="flex-grow flex items-start justify-between gap-4">
                <span 
                  class="text-xs md:text-sm font-sans leading-relaxed text-[var(--text-primary)]"
                  :class="{ 'line-through text-[var(--text-muted)]': checked[itemKey(sIdx, iIdx)] }"
                >
                  {{ item }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Navigation Footer -->
      <div class="flex justify-between items-center bg-[var(--surface-0)] border border-[var(--border)] rounded-none p-4 mt-6">
        <button
          class="text-xs px-3.5 py-2 rounded-none border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-all duration-150 flex items-center gap-1.5 font-medium bg-white"
          :disabled="selectedWeekIndex === 0"
          @click="emit('change-week', selectedWeekIndex - 1)"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
          </svg>
          <span>Previous</span>
        </button>

        <span class="text-xs text-[var(--text-muted)] font-bold font-mono">
          {{ activeWeekDone }} / {{ activeWeekTotal }} COMPLETED
        </span>

        <button
          class="text-xs px-3.5 py-2 rounded-none border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-all duration-150 flex items-center gap-1.5 font-medium bg-white"
          :disabled="selectedWeekIndex === schedule.weeks.length - 1"
          @click="emit('change-week', selectedWeekIndex + 1)"
        >
          <span>Next</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
  
  <!-- Empty State -->
  <div v-else class="flex-grow flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto h-full">
    <div class="w-12 h-12 rounded-none bg-[var(--surface-0)] border border-[var(--border)] flex items-center justify-center text-[var(--text-primary)] mb-4">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
      </svg>
    </div>
    <h2 class="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">No schedule selected</h2>
    <p class="text-xs text-[var(--text-muted)] mt-2 font-sans leading-relaxed">
      Select a schedule from the sidebar or click "Import Schedule" to load an interactive html schedule template.
    </p>
  </div>
</template>

<style scoped>
/* Hide scrollbar for Chrome, Safari and Opera */
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
/* Hide scrollbar for IE, Edge and Firefox */
.no-scrollbar {
  -ms-overflow-style: none;  /* IE and Edge */
  scrollbar-width: none;  /* Firefox */
}
</style>
