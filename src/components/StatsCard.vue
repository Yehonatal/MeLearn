<script setup>
defineProps({
  value: {
    type: String,
    required: true
  },
  label: {
    type: String,
    required: true
  },
  accentColor: {
    type: String,
    default: 'var(--text-accent)'
  }
})
</script>

<template>
  <div class="bg-[var(--bg-card)] border border-[var(--border)] rounded-none p-4 flex flex-col items-center text-center shadow-none hover:border-[var(--border-strong)] transition-all duration-150">
    <div 
      class="text-xl font-bold tracking-tight transition-colors duration-150" 
      :style="{ color: accentColor }"
    >
      {{ value }}
    </div>
    <div class="text-[10px] uppercase font-semibold text-[var(--text-muted)] mt-2 tracking-wider leading-relaxed" v-html="label"></div>
  </div>
</template>
