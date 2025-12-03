<template>
  <div class="w-20 bg-gray-50 shadow-md flex flex-col items-center p-2 space-y-2">
    <button 
      v-for="tool in tools" 
      :key="tool.type"
      @click="selectTool(tool.type)"
      :class="[
        'w-14 h-14 rounded flex items-center justify-center',
        selectedTool === tool.type ? 'bg-blue-500 text-white' : 'bg-white hover:bg-gray-200'
      ]"
      :title="tool.label"
    >
      {{ tool.icon }}
    </button>
  </div>
</template>

<script setup>
import { ref, inject } from 'vue'

const selectedTool = inject('selectedTool')

const tools = [
  { type: 'wall', icon: '🧱', label: '墙体' },
  { type: 'door', icon: '🚪', label: '门' },
  { type: 'window', icon: '🪟', label: '窗' },
  { type: 'bed', icon: '🛏️', label: '床' },
  { type: 'sofa', icon: '🛋️', label: '沙发' },
  { type: 'table', icon: '🪑', label: '桌椅' }
]

const selectTool = (type) => {
  selectedTool.value = type
}
</script>
