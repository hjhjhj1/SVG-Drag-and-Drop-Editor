<template>
  <div
    ref="containerRef"
    class="flex-1 relative bg-gray-100 overflow-hidden"
    @drop="handleDrop"
    @dragover.prevent
    @wheel.prevent="handleWheel"
  >
    <!-- 网格背景（固定，不受缩放和平移影响） -->
    <svg
      class="absolute top-0 left-0 w-full h-full pointer-events-none"
    >
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" stroke-width="0.5"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>

    <!-- SVG 元素画布（可缩放和平移） -->
    <svg
      ref="svgRef"
      :width="containerWidth"
      :height="containerHeight"
      class="absolute top-0 left-0"
      :style="{ transform: `translate(${panX}px, ${panY}px) scale(${zoom})` }"
    >
      <!-- 元素渲染区域 -->
      <g class="elements-container">
        <SvgElement
          v-for="element in elements"
          :key="element.id"
          :element="element"
          :selected="selectedElement?.id === element.id"
          @update="handleUpdateElement"
          @select="handleSelectElement"
          @delete="handleDeleteElement"
        />
      </g>
    </svg>

    <!-- 缩放指示器 -->
    <div class="absolute top-4 right-4 bg-white px-3 py-1 rounded-lg shadow-sm text-sm font-medium text-gray-700">
      {{ Math.round(zoom * 100) }}%
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useMouse } from '@vueuse/core'
import SvgElement from './SvgElement.vue'

const props = defineProps({
  elements: {
    type: Array,
    required: true
  },
  selectedElement: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['select-element', 'update-element', 'delete-element'])

const containerRef = ref(null)
const svgRef = ref(null)
const containerWidth = ref(0)
const containerHeight = ref(0)
const zoom = ref(1)
const panX = ref(0)
const panY = ref(0)
const isPanning = ref(false)
const lastMouseX = ref(0)
const lastMouseY = ref(0)

const { x: mouseX, y: mouseY } = useMouse(containerRef)

// 更新容器尺寸
const updateContainerSize = () => {
  if (containerRef.value) {
    containerWidth.value = containerRef.value.clientWidth
    containerHeight.value = containerRef.value.clientHeight
  }
}

// 处理滚轮缩放
const handleWheel = (event) => {
  const delta = event.deltaY > 0 ? 0.9 : 1.1
  const newZoom = Math.max(0.1, Math.min(5, zoom.value * delta))

  // 基于鼠标位置缩放
  const rect = containerRef.value.getBoundingClientRect()
  const mouseXInContainer = event.clientX - rect.left
  const mouseYInContainer = event.clientY - rect.top

  const svgX = (mouseXInContainer - panX.value) / zoom.value
  const svgY = (mouseYInContainer - panY.value) / zoom.value

  zoom.value = newZoom

  panX.value = mouseXInContainer - svgX * zoom.value
  panY.value = mouseYInContainer - svgY * zoom.value
}

// 处理拖拽放置
const handleDrop = (event) => {
  event.preventDefault()
  const elementType = event.dataTransfer.getData('elementType')

  if (elementType) {
    const rect = containerRef.value.getBoundingClientRect()
    const x = (event.clientX - rect.left - panX.value) / zoom.value
    const y = (event.clientY - rect.top - panY.value) / zoom.value

    // 触发添加元素事件
    emit('update-element', null, { type: elementType, x, y })
  }
}

// 处理元素更新
const handleUpdateElement = (id, updates) => {
  emit('update-element', id, updates)
}

// 处理元素选择
const handleSelectElement = (element) => {
  emit('select-element', element)
}

// 处理元素删除
const handleDeleteElement = (id) => {
  emit('delete-element', id)
}

// 重置缩放
const resetZoom = () => {
  zoom.value = 1
  panX.value = 0
  panY.value = 0
}

// 导出 PNG
const exportPNG = () => {
  if (!svgRef.value) return

  const svg = svgRef.value
  const serializer = new XMLSerializer()
  const svgStr = serializer.serializeToString(svg)
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)

  const img = new Image()
  img.onload = () => {
    const canvas = document.createElement('canvas')
    canvas.width = img.width
    canvas.height = img.height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#f3f4f6'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0)

    const link = document.createElement('a')
    link.download = `floor-plan-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()

    URL.revokeObjectURL(url)
  }
  img.src = url
}

// 暴露方法
defineExpose({
  resetZoom,
  exportPNG
})

// 事件监听
onMounted(() => {
  updateContainerSize()
  window.addEventListener('resize', updateContainerSize)

  // 鼠标按下事件（用于平移）
  containerRef.value.addEventListener('mousedown', (e) => {
    // 只要点击容器内的任意元素，都允许平移
    isPanning.value = true
    lastMouseX.value = e.clientX
    lastMouseY.value = e.clientY
  })

  window.addEventListener('mousemove', (e) => {
    if (isPanning.value) {
      const deltaX = e.clientX - lastMouseX.value
      const deltaY = e.clientY - lastMouseY.value
      panX.value += deltaX
      panY.value += deltaY
      lastMouseX.value = e.clientX
      lastMouseY.value = e.clientY
    }
  })

  window.addEventListener('mouseup', () => {
    isPanning.value = false
  })
})

onUnmounted(() => {
  window.removeEventListener('resize', updateContainerSize)
})
</script>