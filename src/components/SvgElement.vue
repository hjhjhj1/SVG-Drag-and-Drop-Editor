<template>
  <g
    :transform="`translate(${element.x}, ${element.y}) rotate(${element.rotation})`"
    @click.stop="handleSelect"
    class="element-group cursor-move"
  >
    <!-- 元素图形 -->
    <g class="element-shape" :class="`element-${element.type}`">
      <!-- 墙体 -->
      <rect
        v-if="element.type === 'wall'"
        :width="element.width"
        :height="element.height"
        :x="-element.width / 2"
        :y="-element.height / 2"
        fill="#4b5563"
        stroke="#1f2937"
        stroke-width="2"
        rx="2"
      />
      
      <!-- 门 -->
      <g v-else-if="element.type === 'door'">
        <rect
          :width="element.width"
          :height="element.height"
          :x="-element.width / 2"
          :y="-element.height / 2"
          fill="#fbbf24"
          stroke="#f59e0b"
          stroke-width="2"
          rx="2"
        />
        <line
          x1="-element.width / 2 + 10"
          y1="-element.height / 2 + 5"
          x2="element.width / 2 - 10"
          y2="element.height / 2 - 5"
          stroke="#d97706"
          stroke-width="2"
        />
      </g>
      
      <!-- 窗 -->
      <rect
        v-else-if="element.type === 'window'"
        :width="element.width"
        :height="element.height"
        :x="-element.width / 2"
        :y="-element.height / 2"
        fill="#60a5fa"
        stroke="#3b82f6"
        stroke-width="2"
        rx="2"
      >
        <animate attributeName="opacity" values="0.7;0.9;0.7" dur="2s" repeatCount="indefinite" />
      </rect>
      
      <!-- 床 -->
      <g v-else-if="element.type === 'bed'">
        <rect
          :width="element.width"
          :height="element.height"
          :x="-element.width / 2"
          :y="-element.height / 2"
          fill="#ec4899"
          stroke="#db2777"
          stroke-width="2"
          rx="4"
        />
        <rect
          :width="element.width - 10"
          :height="element.height / 3"
          :x="-element.width / 2 + 5"
          :y="-element.height / 2 + 5"
          fill="#f472b6"
          stroke="#e11d48"
          stroke-width="1"
          rx="2"
        />
      </g>
      
      <!-- 沙发 -->
      <g v-else-if="element.type === 'sofa'">
        <rect
          :width="element.width"
          :height="element.height"
          :x="-element.width / 2"
          :y="-element.height / 2"
          fill="#8b5cf6"
          stroke="#7c3aed"
          stroke-width="2"
          rx="6"
        />
        <circle
          :cx="-element.width / 2 + 15"
          :cy="-element.height / 2 + 15"
          r="5"
          fill="#a78bfa"
        />
        <circle
          :cx="element.width / 2 - 15"
          :cy="-element.height / 2 + 15"
          r="5"
          fill="#a78bfa"
        />
      </g>
      
      <!-- 桌椅 -->
      <g v-else-if="element.type === 'table'">
        <!-- 桌子 -->
        <rect
          :width="element.width"
          :height="element.height * 0.6"
          :x="-element.width / 2"
          :y="-element.height * 0.3"
          fill="#d97706"
          stroke="#92400e"
          stroke-width="2"
          rx="2"
        />
        <!-- 椅子 -->
        <g v-for="i in 4" :key="i">
          <rect
            :width="element.width * 0.15"
            :height="element.height * 0.3"
            :x="Math.cos((i - 1) * Math.PI / 2) * (element.width / 2 + 20) - element.width * 0.075"
            :y="Math.sin((i - 1) * Math.PI / 2) * (element.height * 0.3 + 20) - element.height * 0.15"
            fill="#6b7280"
            stroke="#374151"
            stroke-width="1"
            rx="1"
          />
        </g>
      </g>
    </g>
    
    <!-- 选中状态指示器 -->
    <g v-if="selected" class="selection-indicator">
      <!-- 边框 -->
      <rect
        :width="element.width + 8"
        :height="element.height + 8"
        :x="-element.width / 2 - 4"
        :y="-element.height / 2 - 4"
        fill="none"
        stroke="#3b82f6"
        stroke-width="2"
        stroke-dasharray="5,5"
      />
      
      <!-- 控制点 -->
      <circle
        v-for="(point, i) in controlPoints"
        :key="i"
        :cx="point.x"
        :cy="point.y"
        r="4"
        fill="#3b82f6"
        stroke="white"
        stroke-width="2"
        class="control-point cursor-pointer"
        @mousedown.stop="startResize(i)"
      />
    </g>
    
    <!-- 拖拽手柄 -->
    <use
      v-if="selected"
      href="#drag-handle"
      class="drag-handle"
    />
  </g>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useMouse } from '@vueuse/core'

const props = defineProps({
  element: {
    type: Object,
    required: true
  },
  selected: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update', 'select', 'delete'])

const controlPoints = computed(() => {
  const { width, height } = props.element
  return [
    { x: -width / 2, y: -height / 2 }, // 左上
    { x: 0, y: -height / 2 }, // 中上
    { x: width / 2, y: -height / 2 }, // 右上
    { x: width / 2, y: 0 }, // 右中
    { x: width / 2, y: height / 2 }, // 右下
    { x: 0, y: height / 2 }, // 中下
    { x: -width / 2, y: height / 2 }, // 左下
    { x: -width / 2, y: 0 } // 左中
  ]
})

const isDragging = ref(false)
const isResizing = ref(false)
const resizeHandle = ref(null)
const lastMouseX = ref(0)
const lastMouseY = ref(0)
const lastElementX = ref(0)
const lastElementY = ref(0)
const lastWidth = ref(0)
const lastHeight = ref(0)

const { x: mouseX, y: mouseY } = useMouse()

// 处理选择
const handleSelect = () => {
  emit('select', props.element)
}

// 开始拖拽
const startDrag = (event) => {
  isDragging.value = true
  lastMouseX.value = event.clientX
  lastMouseY.value = event.clientY
  lastElementX.value = props.element.x
  lastElementY.value = props.element.y
  
  // 添加全局事件监听
  window.addEventListener('mousemove', handleDrag)
  window.addEventListener('mouseup', stopDrag)
}

// 处理拖拽
const handleDrag = (event) => {
  if (!isDragging.value) return
  
  const deltaX = event.clientX - lastMouseX.value
  const deltaY = event.clientY - lastMouseY.value
  
  let newX = lastElementX.value + deltaX
  let newY = lastElementY.value + deltaY
  
  // 墙体自动吸附
  if (props.element.type === 'wall') {
    const snapThreshold = 8
    // 这里可以添加吸附逻辑
  }
  
  emit('update', props.element.id, { x: newX, y: newY })
}

// 停止拖拽
const stopDrag = () => {
  isDragging.value = false
  window.removeEventListener('mousemove', handleDrag)
  window.removeEventListener('mouseup', stopDrag)
}

// 开始调整大小
const startResize = (handleIndex) => {
  isResizing.value = true
  resizeHandle.value = handleIndex
  lastMouseX.value = mouseX.value
  lastMouseY.value = mouseY.value
  lastWidth.value = props.element.width
  lastHeight.value = props.element.height
  
  window.addEventListener('mousemove', handleResize)
  window.addEventListener('mouseup', stopResize)
}

// 处理调整大小
const handleResize = () => {
  if (!isResizing.value) return
  
  const deltaX = mouseX.value - lastMouseX.value
  const deltaY = mouseY.value - lastMouseY.value
  let newWidth = lastWidth.value
  let newHeight = lastHeight.value
  let newX = props.element.x
  let newY = props.element.y
  
  switch (resizeHandle.value) {
    case 0: // 左上
      newWidth = Math.max(20, lastWidth.value - deltaX)
      newHeight = Math.max(10, lastHeight.value - deltaY)
      newX = props.element.x + deltaX
      newY = props.element.y + deltaY
      break
    case 2: // 右上
      newWidth = Math.max(20, lastWidth.value + deltaX)
      newHeight = Math.max(10, lastHeight.value - deltaY)
      newY = props.element.y + deltaY
      break
    case 4: // 右下
      newWidth = Math.max(20, lastWidth.value + deltaX)
      newHeight = Math.max(10, lastHeight.value + deltaY)
      break
    case 6: // 左下
      newWidth = Math.max(20, lastWidth.value - deltaX)
      newHeight = Math.max(10, lastHeight.value + deltaY)
      newX = props.element.x + deltaX
      break
    case 1: // 中上
      newHeight = Math.max(10, lastHeight.value - deltaY)
      newY = props.element.y + deltaY
      break
    case 5: // 中下
      newHeight = Math.max(10, lastHeight.value + deltaY)
      break
    case 3: // 右中
      newWidth = Math.max(20, lastWidth.value + deltaX)
      break
    case 7: // 左中
      newWidth = Math.max(20, lastWidth.value - deltaX)
      newX = props.element.x + deltaX
      break
  }
  
  emit('update', props.element.id, { width: newWidth, height: newHeight, x: newX, y: newY })
}

// 停止调整大小
const stopResize = () => {
  isResizing.value = false
  window.removeEventListener('mousemove', handleResize)
  window.removeEventListener('mouseup', stopResize)
}

// 键盘事件处理
const handleKeyDown = (event) => {
  if (!props.selected) return
  
  switch (event.key) {
    case 'Delete':
    case 'Backspace':
      emit('delete', props.element.id)
      break
    case 'ArrowUp':
      emit('update', props.element.id, { y: props.element.y - 5 })
      event.preventDefault()
      break
    case 'ArrowDown':
      emit('update', props.element.id, { y: props.element.y + 5 })
      event.preventDefault()
      break
    case 'ArrowLeft':
      emit('update', props.element.id, { x: props.element.x - 5 })
      event.preventDefault()
      break
    case 'ArrowRight':
      emit('update', props.element.id, { x: props.element.x + 5 })
      event.preventDefault()
      break
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<style scoped>
.element-group {
  transition: opacity 0.2s;
}

.element-group:hover {
  opacity: 0.8;
}

.selection-indicator {
  pointer-events: none;
}

.control-point {
  pointer-events: all;
  transition: r 0.2s;
}

.control-point:hover {
  r: 6;
}

.drag-handle {
  pointer-events: all;
}
</style>