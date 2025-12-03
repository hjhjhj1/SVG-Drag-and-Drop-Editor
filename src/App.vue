<template>
  <div class="w-full h-full flex flex-col bg-gray-100">
    <!-- 顶部操作栏 -->
    <header class="bg-white shadow-md p-2 flex items-center justify-between">
      <div class="flex space-x-2">
        <button @click="undo" class="p-2 hover:bg-gray-200 rounded">
          ↶ 撤销
        </button>
        <button @click="redo" class="p-2 hover:bg-gray-200 rounded">
          ↷ 重做
        </button>
        <button @click="clear" class="p-2 hover:bg-gray-200 rounded">
          清空
        </button>
        <button @click="exportPNG" class="p-2 hover:bg-gray-200 rounded">
          导出 PNG
        </button>
      </div>
      <div class="flex space-x-2">
        <button @click="resetZoom" class="p-2 hover:bg-gray-200 rounded">
          1:1 复位
        </button>
      </div>
    </header>

    <!-- 主内容区 -->
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧工具栏 -->
      <ToolPanel />

      <!-- 画布区域 -->
      <main class="flex-1 relative overflow-hidden bg-white">
        <Canvas />
      </main>
    </div>

    <!-- 底部状态栏 -->
    <footer class="bg-white shadow-inner p-2 flex items-center justify-between">
      <div>一个格子：{{ gridSize.toFixed(2) }} 米</div>
      <div>房间面积：{{ area.toFixed(2) }} 平方米</div>
      <div>周长：{{ perimeter.toFixed(2) }} 米</div>
    </footer>
  </div>
</template>

<script setup>
import { ref, provide, onMounted, onUnmounted } from 'vue'
import ToolPanel from './components/ToolPanel.vue'
import Canvas from './components/Canvas.vue'
import * as turf from '@turf/turf'

// 状态管理
const elements = ref([])
const selectedTool = ref('wall')
const zoom = ref(1)
const undoStack = ref([])
const redoStack = ref([])
const area = ref(0)
const perimeter = ref(0)
const gridSize = ref(0.5) // 每个格子代表0.5米

// 保存状态到撤销栈
const saveState = () => {
  undoStack.value.push(JSON.parse(JSON.stringify(elements.value)))
  redoStack.value = []
}

// 撤销
const undo = () => {
  if (undoStack.value.length > 0) {
    redoStack.value.push(JSON.parse(JSON.stringify(elements.value)))
    elements.value = undoStack.value.pop()
    calculateAreaAndPerimeter()
  }
}

// 重做
const redo = () => {
  if (redoStack.value.length > 0) {
    undoStack.value.push(JSON.parse(JSON.stringify(elements.value)))
    elements.value = redoStack.value.pop()
    calculateAreaAndPerimeter()
  }
}

// 清空
const clear = () => {
  saveState()
  elements.value = []
  area.value = 0
  perimeter.value = 0
}

// 导出 SVG
const exportPNG = () => {
  const svg = document.querySelector('svg')
  const serializer = new XMLSerializer()
  const svgString = serializer.serializeToString(svg)
  const blob = new Blob([svgString], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = 'floorplan.svg'
  link.href = url
  link.click()
  URL.revokeObjectURL(url)
}

// 重置缩放
const resetZoom = () => {
  zoom.value = 1
}

// 计算面积和周长
const calculateAreaAndPerimeter = () => {
  // 找到所有墙体元素
  const walls = elements.value.filter(el => el.type === 'wall')

  if (walls.length < 3) {
    area.value = 0
    perimeter.value = 0
    return
  }

  // 这里简化处理，实际应该根据墙体连接关系构建多边形
  // 暂时使用 Turf.js 计算简单多边形的面积和周长
  // 假设墙体按顺序连接形成一个多边形
  const coordinates = walls.map(wall => [wall.x1, wall.y1])

  // 闭合多边形
  if (coordinates.length > 0) {
    coordinates.push(coordinates[0])
  }

  const polygon = turf.polygon([coordinates])
  const scaleFactor = 0.1 // 缩放系数，将数值缩小10倍
  area.value = (turf.area(polygon) / 10000) * scaleFactor // 转换为平方米并缩放
  perimeter.value = (turf.length(polygon) * 1000) * scaleFactor // 转换为米并缩放
}

// 提供全局状态
provide('elements', elements)
provide('selectedTool', selectedTool)
provide('zoom', zoom)
provide('saveState', saveState)
provide('calculateAreaAndPerimeter', calculateAreaAndPerimeter)

// 监听滚轮事件进行缩放
const handleWheel = (e) => {
  e.preventDefault()
  const delta = e.deltaY > 0 ? 0.9 : 1.1
  zoom.value = Math.max(0.1, Math.min(5, zoom.value * delta))
}

onMounted(() => {
  window.addEventListener('wheel', handleWheel, { passive: false })
})

onUnmounted(() => {
  window.removeEventListener('wheel', handleWheel)
})
</script>



