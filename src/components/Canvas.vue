<template>
  <div class="flex-1 h-full relative overflow-hidden bg-gray-50">
    <div
      ref="canvasContainer"
      class="absolute inset-0 cursor-crosshair"
      @wheel="handleZoom"
      @drop="handleDrop"
      @dragover="handleDragOver"
    >
      <svg
        ref="svgCanvas"
        :style="{ transform: `scale(${scale}) translate(${offsetX}px, ${offsetY}px)` }"
        class="w-full h-full"
        @mousedown="handleCanvasMouseDown"
        @mousemove="handleCanvasMouseMove"
        @mouseup="handleCanvasMouseUp"
        @mouseleave="handleCanvasMouseUp"
      >
        <!-- 网格背景 -->
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e0e0e0" stroke-width="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"/>

        <!-- 墙体 -->
        <g class="walls">
          <line
            v-for="wall in walls"
            :key="wall.id"
            :x1="wall.x1"
            :y1="wall.y1"
            :x2="wall.x2"
            :y2="wall.y2"
            stroke="#333"
            stroke-width="4"
            class="cursor-pointer"
            @mousedown="handleWallMouseDown(wall, $event)"
          />
          <!-- 墙体端点 -->
          <circle
            v-for="wall in walls"
            :key="`start-${wall.id}`"
            :cx="wall.x1"
            :cy="wall.y1"
            r="5"
            fill="#4299e1"
            class="cursor-move"
            @mousedown="handleEndpointMouseDown(wall, 'start', $event)"
          />
          <circle
            v-for="wall in walls"
            :key="`end-${wall.id}`"
            :cx="wall.x2"
            :cy="wall.y2"
            r="5"
            fill="#4299e1"
            class="cursor-move"
            @mousedown="handleEndpointMouseDown(wall, 'end', $event)"
          />
        </g>

        <!-- 家具 -->
        <g class="furniture">
          <g
            v-for="item in furniture"
            :key="item.id"
            :transform="`translate(${item.x}, ${item.y})`"
            class="cursor-move"
            @mousedown="handleFurnitureMouseDown(item, $event)"
          >
            <component :is="getFurnitureIcon(item.type)" class="w-16 h-16" />
          </g>
        </g>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, inject, onMounted } from 'vue'
import { useDrag } from '@vueuse/gesture'

// 从父组件注入状态
const scale = inject('scale')
const offsetX = inject('offsetX')
const offsetY = inject('offsetY')
const svgCanvas = inject('svgCanvas')
const canvasContainer = inject('canvasContainer')
const walls = inject('walls')
const furniture = inject('furniture')
const getWallId = inject('wallIdCounter')
const getFurnitureId = inject('furnitureIdCounter')

const selectedTool = inject('selectedTool')

// 家具图标组件
const DoorIcon = {
  template: `
    <svg viewBox="0 0 24 24" fill="#8b7355">
      <rect x="6" y="2" width="4" height="20" rx="1"/>
      <circle cx="8" cy="12" r="1" fill="#333"/>
    </svg>
  `
}

const WindowIcon = {
  template: `
    <svg viewBox="0 0 24 24" fill="#63b3ed">
      <rect x="4" y="4" width="16" height="16" rx="1" stroke="#4299e1" stroke-width="2" fill="rgba(99, 179, 237, 0.3)"/>
      <line x1="12" y1="4" x2="12" y2="20" stroke="#4299e1" stroke-width="2"/>
      <line x1="4" y1="12" x2="20" y2="12" stroke="#4299e1" stroke-width="2"/>
    </svg>
  `
}

const BedIcon = {
  template: `
    <svg viewBox="0 0 24 24" fill="#f6ad55">
      <rect x="3" y="8" width="18" height="10" rx="1"/>
      <rect x="3" y="6" width="6" height="2" rx="1"/>
      <rect x="15" y="6" width="6" height="2" rx="1"/>
    </svg>
  `
}

const SofaIcon = {
  template: `
    <svg viewBox="0 0 24 24" fill="#9f7aea">
      <rect x="2" y="10" width="20" height="8" rx="1"/>
      <rect x="2" y="8" width="4" height="2" rx="1"/>
      <rect x="18" y="8" width="4" height="2" rx="1"/>
    </svg>
  `
}

const TableIcon = {
  template: `
    <svg viewBox="0 0 24 24" fill="#8b7355">
      <rect x="6" y="6" width="12" height="12" rx="1" fill="rgba(139, 115, 85, 0.3)" stroke="#8b7355" stroke-width="2"/>
      <rect x="4" y="18" width="4" height="4" rx="0.5"/>
      <rect x="16" y="18" width="4" height="4" rx="0.5"/>
    </svg>
  `
}

// 墙体绘制状态
const isDrawingWall = ref(false)
const currentWall = ref(null)

// 拖拽状态
const draggingItem = ref(null)
const draggingType = ref(null)
const dragStartX = ref(0)
const dragStartY = ref(0)

const handleCanvasMouseDown = (event) => {
  if (selectedTool.value === 'wall') {
    const { x, y } = getSvgCoordinates(event)
    isDrawingWall.value = true
    currentWall.value = { x1: x, y1: y, x2: x, y2: y }
  }
}

const handleCanvasMouseMove = (event) => {
  const { x, y } = getSvgCoordinates(event)

  if (isDrawingWall.value && currentWall.value) {
    const snapped = snapToEndpoints(x, y)
    currentWall.value.x2 = snapped.x
    currentWall.value.y2 = snapped.y
  }
}

const handleCanvasMouseUp = (event) => {
  if (isDrawingWall.value && currentWall.value) {
    const { x, y } = getSvgCoordinates(event)
    const snapped = snapToEndpoints(x, y)
    currentWall.value.x2 = snapped.x
    currentWall.value.y2 = snapped.y

    walls.push({
      id: getWallId(),
      ...currentWall.value
    })

    isDrawingWall.value = false
    currentWall.value = null
  }
}

const handleDrop = (event) => {
  event.preventDefault()
  const type = event.dataTransfer.getData('application/vue-draggable')
  if (type) {
    const { x, y } = getSvgCoordinates(event)
    addFurniture(type, x, y)
  }
}

const handleDragOver = (event) => {
  event.preventDefault()
}

const addFurniture = (type, x, y) => {
  furniture.push({
    id: getFurnitureId(),
    type,
    x,
    y
  })
}

const getSvgCoordinates = (event) => {
  if (!svgCanvas.value) return { x: 0, y: 0 }
  const rect = svgCanvas.value.getBoundingClientRect()
  return {
    x: (event.clientX - rect.left) / scale.value - offsetX.value,
    y: (event.clientY - rect.top) / scale.value - offsetY.value
  }
}

const snapToEndpoints = (x, y) => {
  const snapThreshold = 8
  let snappedX = x
  let snappedY = y

  walls.forEach(wall => {
    const endpoints = [
      { x: wall.x1, y: wall.y1 },
      { x: wall.x2, y: wall.y2 }
    ]

    endpoints.forEach(endpoint => {
      const dx = Math.abs(x - endpoint.x)
      const dy = Math.abs(y - endpoint.y)
      if (dx < snapThreshold && dy < snapThreshold) {
        snappedX = endpoint.x
        snappedY = endpoint.y
      }
    })
  })

  return { x: snappedX, y: snappedY }
}

// 墙体拖拽处理
const handleWallMouseDown = (wall, event) => {
  event.stopPropagation()
  draggingItem.value = wall
  draggingType.value = 'wall'
  const { x, y } = getSvgCoordinates(event)
  dragStartX.value = x - (wall.x1 + wall.x2) / 2
  dragStartY.value = y - (wall.y1 + wall.y2) / 2
}

// 端点拖拽处理
const handleEndpointMouseDown = (wall, endpoint, event) => {
  event.stopPropagation()
  draggingItem.value = wall
  draggingType.value = endpoint
  const { x, y } = getSvgCoordinates(event)
  dragStartX.value = x - wall[`x${endpoint === 'start' ? '1' : '2'}`]
  dragStartY.value = y - wall[`y${endpoint === 'start' ? '1' : '2'}`]
}

// 家具拖拽处理
const handleFurnitureMouseDown = (item, event) => {
  event.stopPropagation()
  draggingItem.value = item
  draggingType.value = 'furniture'
  const { x, y } = getSvgCoordinates(event)
  dragStartX.value = x - item.x
  dragStartY.value = y - item.y
}

// 缩放处理
const handleZoom = (event) => {
  event.preventDefault()
  const zoomFactor = event.deltaY > 0 ? 0.9 : 1.1
  scale.value = Math.max(0.1, Math.min(5, scale.value * zoomFactor))
}

// 获取家具图标组件
const getFurnitureIcon = (type) => {
  const icons = {
    door: DoorIcon,
    window: WindowIcon,
    bed: BedIcon,
    sofa: SofaIcon,
    table: TableIcon
  }
  return icons[type] || DoorIcon
}

// 全局鼠标移动处理
const handleGlobalMouseMove = (event) => {
  if (!draggingItem.value) return

  const { x, y } = getSvgCoordinates(event)

  if (draggingType.value === 'wall') {
    const centerX = x - dragStartX.value
    const centerY = y - dragStartY.value
    const dx = draggingItem.value.x2 - draggingItem.value.x1
    const dy = draggingItem.value.y2 - draggingItem.value.y1

    draggingItem.value.x1 = centerX - dx / 2
    draggingItem.value.y1 = centerY - dy / 2
    draggingItem.value.x2 = centerX + dx / 2
    draggingItem.value.y2 = centerY + dy / 2
  } else if (draggingType.value === 'start' || draggingType.value === 'end') {
    const coordX = x - dragStartX.value
    const coordY = y - dragStartY.value
    const snapped = snapToEndpoints(coordX, coordY)

    draggingItem.value[`x${draggingType.value === 'start' ? '1' : '2'}`] = snapped.x
    draggingItem.value[`y${draggingType.value === 'start' ? '1' : '2'}`] = snapped.y
  } else if (draggingType.value === 'furniture') {
    draggingItem.value.x = x - dragStartX.value
    draggingItem.value.y = y - dragStartY.value
  }
}

const handleGlobalMouseUp = () => {
  draggingItem.value = null
  draggingType.value = null
}

onMounted(() => {
  window.addEventListener('mousemove', handleGlobalMouseMove)
  window.addEventListener('mouseup', handleGlobalMouseUp)
})
</script>