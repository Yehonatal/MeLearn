<script setup>
import { ref, onMounted, computed } from 'vue'
import Sidebar from './components/Sidebar.vue'
import ScheduleDetails from './components/ScheduleDetails.vue'
import { parseSchedule } from './utils/parser'

// Eager glob import of any .html files inside the schedules directory at the root
const rawSchedules = import.meta.glob('../schedules/*.html', { query: '?raw', import: 'default', eager: true })

const schedules = ref([])
const selectedScheduleId = ref('')
const selectedWeekIndex = ref(0)
const checkedStates = ref({}) // Keyed by: fileName -> { 'weekIndex-sectionIndex-itemIndex': boolean }
const isMobileMenuOpen = ref(false)

// Select a schedule and load it
const selectSchedule = (fileName) => {
  selectedScheduleId.value = fileName
  selectedWeekIndex.value = 0
  localStorage.setItem('melearn_last_selected_schedule', fileName)
  
  if (!checkedStates.value[fileName]) {
    loadChecklistForSchedule(fileName)
  }
}

// Load a specific schedule's progress state
const loadChecklistForSchedule = (fileName) => {
  try {
    const saved = localStorage.getItem(`melearn_checklist_${fileName}`)
    if (saved) {
      checkedStates.value[fileName] = JSON.parse(saved)
    } else {
      checkedStates.value[fileName] = {}
    }
  } catch (e) {
    checkedStates.value[fileName] = {}
  }
}

// Save checklist state to localStorage
const saveChecklistForSchedule = (fileName) => {
  try {
    const state = checkedStates.value[fileName] || {}
    localStorage.setItem(`melearn_checklist_${fileName}`, JSON.stringify(state))
  } catch (e) {
    console.error(e)
  }
}

// Retrieve the currently active schedule object
const activeSchedule = computed(() => {
  return schedules.value.find(s => s.fileName === selectedScheduleId.value) || null
})

// Retrieve checklist for active schedule
const activeChecklist = computed(() => {
  if (!selectedScheduleId.value) return {}
  return checkedStates.value[selectedScheduleId.value] || {}
})

// Calculate completion progress percentage for a schedule
const calculateScheduleProgress = (scheduleObj, checkedState) => {
  if (!scheduleObj || !scheduleObj.weeks) return 0
  let total = 0
  let done = 0
  
  scheduleObj.weeks.forEach((w, wi) => {
    if (w.sections) {
      w.sections.forEach((s, si) => {
        if (s.items) {
          s.items.forEach((_, ii) => {
            total++
            if (checkedState && checkedState[`${wi}-${si}-${ii}`]) {
              done++
            }
          })
        }
      })
    }
  })
  
  if (total === 0) return 0
  return Math.round((done / total) * 100)
}

// Schedules list with pre-computed progress values
const schedulesWithProgress = computed(() => {
  return schedules.value.map(s => {
    const stateForSchedule = checkedStates.value[s.fileName] || {}
    return {
      ...s,
      progress: calculateScheduleProgress(s, stateForSchedule)
    }
  })
})

// Toggle an item checked state
const handleToggleItem = (weekIndex, sectionIndex, itemIndex) => {
  const fileName = selectedScheduleId.value
  if (!fileName) return
  
  if (!checkedStates.value[fileName]) {
    checkedStates.value[fileName] = {}
  }
  
  const key = `${weekIndex}-${sectionIndex}-${itemIndex}`
  checkedStates.value[fileName][key] = !checkedStates.value[fileName][key]
  
  saveChecklistForSchedule(fileName)
}

// Reset checklist progress for current active schedule
const handleResetProgress = () => {
  const fileName = selectedScheduleId.value
  if (!fileName) return
  
  if (confirm(`Are you sure you want to reset all progress for "${activeSchedule.value?.title}"?`)) {
    checkedStates.value[fileName] = {}
    saveChecklistForSchedule(fileName)
  }
}

// Handles parsing and saving user uploaded schedule files
const handleUploadSchedule = (event) => {
  const file = event.target.files[0]
  if (!file) return
  
  const reader = new FileReader()
  reader.onload = (e) => {
    const text = e.target.result
    const parsed = parseSchedule(text, file.name)
    if (parsed) {
      const existsIdx = schedules.value.findIndex(s => s.fileName === parsed.fileName)
      if (existsIdx !== -1) {
        schedules.value[existsIdx] = { ...parsed, isCustom: true }
      } else {
        schedules.value.push({ ...parsed, isCustom: true })
      }
      
      saveCustomSchedules()
      selectSchedule(parsed.fileName)
      isMobileMenuOpen.value = false
    } else {
      alert("Failed to parse this HTML schedule. Please verify it contains a script with a 'WEEKS' array in the standard format.")
    }
  }
  reader.readAsText(file)
}

// Deletes custom uploaded schedules
const handleDeleteSchedule = (fileName) => {
  if (confirm(`Remove custom schedule "${fileName}" from your list?`)) {
    schedules.value = schedules.value.filter(s => s.fileName !== fileName)
    saveCustomSchedules()
    
    delete checkedStates.value[fileName]
    localStorage.removeItem(`melearn_checklist_${fileName}`)
    
    if (selectedScheduleId.value === fileName) {
      if (schedules.value.length > 0) {
        selectSchedule(schedules.value[0].fileName)
      } else {
        selectedScheduleId.value = ''
      }
    }
  }
}

// Saves custom schedule structures to localStorage
const saveCustomSchedules = () => {
  const customs = schedules.value.filter(s => s.isCustom)
  localStorage.setItem('melearn_custom_schedules', JSON.stringify(customs))
}

const handleSelectSchedule = (fileName) => {
  selectSchedule(fileName)
  isMobileMenuOpen.value = false
}

const handleWeekChange = (index) => {
  selectedWeekIndex.value = index
}

onMounted(() => {
  // 1. Process files in schedules folder
  const globSchedules = Object.entries(rawSchedules).map(([path, content]) => {
    const fileName = path.split('/').pop()
    return parseSchedule(content, fileName)
  }).filter(s => s !== null)

  // 2. Load custom schedules
  let customs = []
  try {
    const saved = localStorage.getItem('melearn_custom_schedules')
    if (saved) {
      customs = JSON.parse(saved)
    }
  } catch (e) {
    console.error("Failed to load custom schedules:", e)
  }

  // 3. Merge lists without duplicates
  const merged = [...globSchedules]
  customs.forEach(c => {
    if (!merged.some(s => s.fileName === c.fileName)) {
      merged.push({ ...c, isCustom: true })
    }
  })

  schedules.value = merged

  // 4. Preload progress for all schedules
  merged.forEach(s => {
    loadChecklistForSchedule(s.fileName)
  })

  // 5. Restore last active schedule selection
  if (merged.length > 0) {
    const lastSelected = localStorage.getItem('melearn_last_selected_schedule')
    if (lastSelected && merged.some(s => s.fileName === lastSelected)) {
      selectSchedule(lastSelected)
    } else {
      selectSchedule(merged[0].fileName)
    }
  }
})
</script>

<template>
  <div class="flex flex-col lg:flex-row min-h-screen">
    <!-- Mobile top bar - sharp design -->
    <div class="lg:hidden flex items-center justify-between px-6 h-14 bg-[var(--bg-sidebar)] border-b border-[var(--border)] sticky top-0 z-20">
      <div class="flex items-center gap-2.5">
        <img src="/logo.png" alt="MeLearn Logo" class="h-6 w-auto object-contain flex-shrink-0" />
        <span class="font-bold tracking-tight text-xs text-[var(--text-primary)]">MeLearn</span>
      </div>
      <button 
        class="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-2 rounded-none border border-[var(--border)] bg-[var(--surface-0)] transition-colors duration-150"
        @click="isMobileMenuOpen = !isMobileMenuOpen"
        aria-label="Toggle Navigation Drawer"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="4" y1="12" x2="20" y2="12"/>
          <line x1="4" y1="6" x2="20" y2="6"/>
          <line x1="4" y1="18" x2="20" y2="18"/>
        </svg>
      </button>
    </div>

    <!-- Mobile Drawer Overlay -->
    <div 
      v-if="isMobileMenuOpen" 
      class="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 lg:hidden"
      @click="isMobileMenuOpen = false"
    ></div>

    <!-- Sidebar component -->
    <Sidebar 
      :schedules="schedulesWithProgress"
      :selected-schedule-id="selectedScheduleId"
      class="transition-transform duration-300 lg:translate-x-0"
      :class="isMobileMenuOpen 
        ? 'fixed inset-y-0 left-0 z-40 block h-full w-64 shadow-none translate-x-0' 
        : 'hidden lg:flex'"
      @select="handleSelectSchedule"
      @upload="handleUploadSchedule"
      @delete="handleDeleteSchedule"
    />

    <!-- Main Content details component -->
    <main class="flex-grow min-h-screen bg-[var(--bg-app)]">
      <ScheduleDetails 
        :schedule="activeSchedule"
        :checked="activeChecklist"
        :selected-week-index="selectedWeekIndex"
        @toggle-item="handleToggleItem"
        @change-week="handleWeekChange"
        @reset-progress="handleResetProgress"
      />
    </main>
  </div>
</template>
