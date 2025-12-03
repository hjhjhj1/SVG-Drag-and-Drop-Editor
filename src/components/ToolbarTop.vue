<template>
  <div class="h-14 bg-white border-b border-gray-300 flex items-center justify-between px-6">
    <div class="flex items-center gap-3">
      <h1 class="text-xl font-bold text-gray-900">户型图编辑器</h1>
    </div>
    
    <div class="flex items-center gap-2">
      <!-- 撤销 -->
      <button
        class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        @click="handleUndo"
        :disabled="historyIndex <= 0"
        title="撤销"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 7v6h6"/>
          <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>
        </svg>
      </button>
      
      <!-- 重做 -->
      <button
        class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        @click="handleRedo"
        :disabled="historyIndex >= history.length - 1"
        title="重做"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 7v6h-6"/>
          <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 11"/>
        </svg>
      </button>
      
      <div class="w-px h-8 bg-gray-300 mx-1"></div>
      
      <!-- 清空 -->
      <button
        class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-red-50 hover:border-red-400 hover:text-red-600 transition-all"
        @click="handleClear"
        title="清空画布"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
        </svg>
      </button>
      
      <!-- 导出 PNG -->
      <button
        class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-green-50 hover:border-green-400 hover:text-green-600 transition-all"
        @click="handleExportPNG"
        title="导出 PNG"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
      </button>
      
      <div class="w-px h-8 bg-gray-300 mx-1"></div>
      
      <!-- 缩放控制 -->
      <button
        class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all"
        @click="handleZoomOut"
        title="缩小"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          <line x1="11" y1="8" x2="11" y2="14"/>
          <line x1="8" y1="11" x2="14" y2="11"/>
        </svg>
      </button>
      
      <div class="w-12 text-center text-sm font-medium text-gray-700">
        {{ Math.round(scale * 100) }}%
      </div>
      
      <button
        class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all"
        @click="handleZoomIn"
        title="放大"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          <line x1="11" y1="8" x2="11" y2="14"/>
          <line x1="8" y1="11" x2="14" y2="11"/>
        </svg>
      </button>
      
      <!-- 复位 -->
      <button
        class="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all"
        @click="handleResetZoom"
        title="1:1 复位"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
          <path d="M21 3v5h-5"/>
          <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
          <path d="M3 21v-5h5"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, inject } from 'vue'

const scale = inject('scale', ref(1))
const walls = inject('walls', ref([]))
const furniture = inject('furniture', ref([]))
const svgCanvas = inject('svgCanvas', ref(null))

// 历史记录管理
const history = ref([])
const historyIndex = ref(-1)

// 保存当前状态到历史记录
const saveHistory = () => {
  const state = {
    walls: JSON.parse(JSON.stringify(walls.value)),
    furniture: JSON.parse(JSON.stringify(furniture.value))
  }
  
  // 移除当前索引之后的历史记录
  if (historyIndex.value < history.value.length - 1) {
    history.value = history.value.slice(0, historyIndex.value + 1)
  }
  
  history.value.push(state)
  historyIndex.value++
  
  // 限制历史记录数量
  if (history.value.length > 50) {
    history.value.shift()
    historyIndex.value--
  }
}

const handleUndo = () => {
  if (historyIndex.value > 0) {
    historyIndex.value--
    const state = history.value[historyIndex.value]
    walls.value = state.walls
    furniture.value = state.furniture
  }
}

const handleRedo = () => {
  if (historyIndex.value < history.value.length - 1) {
    historyIndex.value++
    const state = history.value[historyIndex.value]
    walls.value = state.walls
    furniture.value = state.furniture
  }
}

const handleClear = () => {
  if (confirm('确定要清空画布吗？')) {
    saveHistory()
    walls.value = []
    furniture.value = []
  }
}

const handleExportPNG = async () => {
  if (!svgCanvas.value) return
  
  const svgElement = svgCanvas.value
  const svgData = new XMLSerializer().serializeToString(svgElement)
  
  // 创建临时 canvas
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  
  // 设置 canvas 大小
  const rect = svgElement.getBoundingClientRect()
  canvas.width = rect.width
  canvas.height = rect.height
  
  // 创建图片
  const img = new Image()
  const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' })
  const svgUrl = URL.createObjectURL(svgBlob)
  
  img.onload = () => {
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    URL.revokeObjectURL(svgUrl)
    
    // 下载 PNG
    const pngUrl = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.download = `floor-plan-${Date.now()}.png`
    link.href = pngUrl
    link.click()
  }
  
  img.src = svgUrl
}

const handleZoomIn = () => {
  scale.value = Math.min(5, scale.value * 1.1)
}

const handleZoomOut = () => {
  scale.value = Math.max(0.1, scale.value * 0.9)
}

const handleResetZoom = () => {
  scale.value = 1
}
</script>