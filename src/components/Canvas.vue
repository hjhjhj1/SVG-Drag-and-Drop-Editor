<template>
  <div class="w-full h-full relative">
    <svg 
      ref="svgRef" 
      class="w-full h-full" 
      @mousedown="handleMouseDown"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseUp"
    >
      <!-- 网格背景 -->
      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e0e0e0" stroke-width="1"/>
      </pattern>
      <rect width="100%" height="100%" fill="url(#grid)"/>

      <!-- 绘制所有元素 -->
      <g :transform="`scale(${zoom})`">
        <Wall 
          v-for="el in elements" 
          :key="el.id"
          :element="el"
          @update="updateElement"
          @delete="deleteElement"
        />
        <Door 
          v-for="el in elements" 
          :key="el.id"
          :element="el"
          @update="updateElement"
          @delete="deleteElement"
        />
        <Window 
          v-for="el in elements" 
          :key="el.id"
          :element="el"
          @update="updateElement"
          @delete="deleteElement"
        />
        <Bed 
          v-for="el in elements" 
          :key="el.id"
          :element="el"
          @update="updateElement"
          @delete="deleteElement"
        />
        <Sofa 
          v-for="el in elements" 
          :key="el.id"
          :element="el"
          @update="updateElement"
          @delete="deleteElement"
        />
        <Table 
          v-for="el in elements" 
          :key="el.id"
          :element="el"
          @update="updateElement"
          @delete="deleteElement"
        />
      </g>

      <!-- 临时绘制线（墙体） -->
      <line 
        v-if="drawing && selectedTool === 'wall'" 
        :x1="startPoint.x" 
        :y1="startPoint.y" 
        :x2="currentPoint.x" 
        :y2="currentPoint.y" 
        stroke="#3b82f6" 
        stroke-width="3" 
      />
    </svg>
  </div>
</template>

<script setup>
import { ref, inject, onMounted } from 'vue'
import { useDrag } from '@vueuse/gesture'
import Wall from './Wall.vue'
import Door from './Door.vue'
import Window from './Window.vue'
import Bed from './Bed.vue'
import Sofa from './Sofa.vue'
import Table from './Table.vue'

const elements = inject('elements')
const selectedTool = inject('selectedTool')
const zoom = inject('zoom')
const saveState = inject('saveState')
const calculateAreaAndPerimeter = inject('calculateAreaAndPerimeter')

const svgRef = ref(null)
const drawing = ref(false)
const startPoint = ref({ x: 0, y: 0 })
const currentPoint = ref({ x: 0, y: 0 })
let elementIdCounter = 0

// 获取 SVG 坐标
const getSvgCoordinates = (event) => {
  const rect = svgRef.value.getBoundingClientRect()
  return {
    x: (event.clientX - rect.left) / zoom.value,
    y: (event.clientY - rect.top) / zoom.value
  }
}

// 鼠标按下事件
const handleMouseDown = (event) => {
  const point = getSvgCoordinates(event)
  
  if (selectedTool.value === 'wall') {
    // 开始绘制墙体
    drawing.value = true
    startPoint.value = snapToEndpoint(point)
    currentPoint.value = startPoint.value
  } else {
    // 为其他元素创建新实例
    createElement(point)
  }
}

// 鼠标移动事件
const handleMouseMove = (event) => {
  if (drawing.value) {
    currentPoint.value = snapToEndpoint(getSvgCoordinates(event))
  }
}

// 鼠标释放事件
const handleMouseUp = (event) => {
  if (drawing.value) {
    // 完成墙体绘制
    const endPoint = snapToEndpoint(getSvgCoordinates(event))
    
    if (startPoint.value.x !== endPoint.x || startPoint.value.y !== endPoint.y) {
      const wall = {
        id: ++elementIdCounter,
        type: 'wall',
        x1: startPoint.value.x,
        y1: startPoint.value.y,
        x2: endPoint.x,
        y2: endPoint.y
      }
      
      saveState()
      elements.value.push(wall)
      calculateAreaAndPerimeter()
    }
    
    drawing.value = false
  }
}

// 吸附到最近的端点（阈值 8px）
const snapToEndpoint = (point) => {
  const threshold = 8 / zoom.value
  
  for (const el of elements.value) {
    if (el.type === 'wall') {
      // 检查起点
      const dx1 = Math.abs(point.x - el.x1)
      const dy1 = Math.abs(point.y - el.y1)
      if (dx1 < threshold && dy1 < threshold) {
        return { x: el.x1, y: el.y1 }
      }
      
      // 检查终点
      const dx2 = Math.abs(point.x - el.x2)
      const dy2 = Math.abs(point.y - el.y2)
      if (dx2 < threshold && dy2 < threshold) {
        return { x: el.x2, y: el.y2 }
      }
    }
  }
  
  // 没有找到匹配的端点，返回原始点
  return point
}

// 创建元素
const createElement = (point) => {
  const element = {
    id: ++elementIdCounter,
    type: selectedTool.value,
    x: point.x,
    y: point.y
  }
  
  saveState()
  elements.value.push(element)
}

// 更新元素
const updateElement = (updatedElement) => {
  const index = elements.value.findIndex(el => el.id === updatedElement.id)
  if (index !== -1) {
    elements.value[index] = { ...updatedElement }
    calculateAreaAndPerimeter()
  }
}

// 删除元素
const deleteElement = (id) => {
  saveState()
  elements.value = elements.value.filter(el => el.id !== id)
  calculateAreaAndPerimeter()
}
</script>
