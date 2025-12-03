<template>
  <div class="w-20 h-full bg-gray-100 border-r border-gray-300 flex flex-col items-center py-4 gap-4">
    <div
      v-for="item in tools"
      :key="item.type"
      class="w-14 h-14 bg-white border-2 border-gray-300 rounded-lg cursor-pointer flex items-center justify-center hover:border-blue-500 hover:bg-blue-50 transition-all"
      @click="handleToolSelect(item.type)"
      @mousedown="(event) => handleToolDragStart(item.type, event)"
      draggable="true"
    >
      <component :is="item.icon" class="w-8 h-8" />
    </div>
  </div>
</template>

<script setup>
import { ref, provide } from 'vue'

// SVG Icon Components
const WallIcon = {
  template: `
    <svg viewBox="0 0 24 24" fill="currentColor">
      <rect x="2" y="2" width="20" height="2" rx="1"/>
      <rect x="2" y="20" width="20" height="2" rx="1"/>
      <rect x="2" y="10" width="20" height="2" rx="1"/>
    </svg>
  `
}

const DoorIcon = {
  template: `
    <svg viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="2" width="4" height="20" rx="1"/>
      <circle cx="8" cy="12" r="1"/>
    </svg>
  `
}

const WindowIcon = {
  template: `
    <svg viewBox="0 0 24 24" fill="currentColor">
      <rect x="4" y="4" width="16" height="16" rx="1" stroke="currentColor" stroke-width="2" fill="none"/>
      <line x1="12" y1="4" x2="12" y2="20" stroke="currentColor" stroke-width="2"/>
      <line x1="4" y1="12" x2="20" y2="12" stroke="currentColor" stroke-width="2"/>
    </svg>
  `
}

const BedIcon = {
  template: `
    <svg viewBox="0 0 24 24" fill="currentColor">
      <rect x="3" y="8" width="18" height="10" rx="1"/>
      <rect x="3" y="6" width="6" height="2" rx="1"/>
      <rect x="15" y="6" width="6" height="2" rx="1"/>
    </svg>
  `
}

const SofaIcon = {
  template: `
    <svg viewBox="0 0 24 24" fill="currentColor">
      <rect x="2" y="10" width="20" height="8" rx="1"/>
      <rect x="2" y="8" width="4" height="2" rx="1"/>
      <rect x="18" y="8" width="4" height="2" rx="1"/>
    </svg>
  `
}

const TableIcon = {
  template: `
    <svg viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="6" width="12" height="12" rx="1"/>
      <rect x="4" y="18" width="4" height="4" rx="0.5"/>
      <rect x="16" y="18" width="4" height="4" rx="0.5"/>
    </svg>
  `
}

const tools = [
  { type: 'wall', icon: WallIcon },
  { type: 'door', icon: DoorIcon },
  { type: 'window', icon: WindowIcon },
  { type: 'bed', icon: BedIcon },
  { type: 'sofa', icon: SofaIcon },
  { type: 'table', icon: TableIcon }
]

const selectedTool = ref(null)

const handleToolSelect = (type) => {
  selectedTool.value = type
}

const handleToolDragStart = (type, event) => {
  event.dataTransfer.effectAllowed = 'copy'
  event.dataTransfer.setData('application/vue-draggable', type)
}

provide('selectedTool', selectedTool)
</script>