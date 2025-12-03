<template>
  <div class="h-screen flex flex-col bg-gray-50">
    <!-- 顶部操作栏 -->
    <HeaderBar
      :can-undo="canUndo"
      :can-redo="canRedo"
      @undo="undo"
      @redo="redo"
      @clear="clear"
      @export="exportPNG"
      @reset-zoom="resetZoom"
    />

    <!-- 主内容区 -->
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧工具栏 -->
      <Sidebar @add-element="addElement" />

      <!-- 画布区域 -->
      <CanvasArea
        ref="canvasRef"
        :elements="elements"
        :selected-element="selectedElement"
        @select-element="selectElement"
        @update-element="updateElement"
        @delete-element="deleteElement"
      />
    </div>

    <!-- 底部状态栏 -->
    <StatusBar :area="calculatedArea" :perimeter="calculatedPerimeter" />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import HeaderBar from './components/HeaderBar.vue'
import Sidebar from './components/Sidebar.vue'
import CanvasArea from './components/CanvasArea.vue'
import StatusBar from './components/StatusBar.vue'
import { calculateRoomArea, calculateRoomPerimeter } from './utils/areaCalculator'

// 状态管理
const elements = ref([])
const selectedElement = ref(null)
const history = ref([])
const historyStep = ref(-1)
const canvasRef = ref(null)

// 计算属性
const canUndo = computed(() => historyStep.value > 0)
const canRedo = computed(() => historyStep.value < history.length - 1)

// 计算面积和周长
const calculatedArea = computed(() => {
  return calculateRoomArea(elements.value)
})

const calculatedPerimeter = computed(() => {
  return calculateRoomPerimeter(elements.value)
})

// 保存历史记录
const saveHistory = () => {
  // 移除当前步骤之后的历史记录
  if (historyStep.value < history.length - 1) {
    history.value = history.value.slice(0, historyStep.value + 1)
  }
  // 添加新记录
  history.value.push(JSON.parse(JSON.stringify(elements.value)))
  historyStep.value++
  // 限制历史记录数量
  if (history.value.length > 50) {
    history.value.shift()
    historyStep.value--
  }
}

// 添加元素
const addElement = (type, x = null, y = null) => {
  // 如果没有指定位置，随机生成一个不重叠的位置
  let newX, newY
  if (x !== null && y !== null) {
    newX = x
    newY = y
  } else {
    // 随机生成位置，避免与现有元素重叠
    newX = Math.random() * 400 + 50
    newY = Math.random() * 300 + 50

    // 简单的碰撞检测（避免完全重叠）
    const elementSize = type === 'wall' ? 200 : (type === 'door' || type === 'window' ? 80 : 120)
    const margin = 20

    elements.value.forEach(el => {
      const distance = Math.sqrt((el.x - newX) ** 2 + (el.y - newY) ** 2)
      if (distance < elementSize + margin) {
        newX += elementSize + margin
        newY += elementSize + margin
      }
    })
  }

  const newElement = {
    id: Date.now() + Math.random(),
    type,
    x: newX,
    y: newY,
    width: type === 'wall' ? 200 : (type === 'door' || type === 'window' ? 80 : 120),
    height: type === 'wall' ? 20 : (type === 'door' || type === 'window' ? 10 : 80),
    rotation: 0
  }

  saveHistory()
  elements.value.push(newElement)
  selectedElement.value = newElement
}

// 更新元素
const updateElement = (id, updates) => {
  const index = elements.value.findIndex(el => el.id === id)
  if (index !== -1) {
    saveHistory()
    elements.value[index] = { ...elements.value[index], ...updates }
  }
}

// 删除元素
const deleteElement = (id) => {
  saveHistory()
  elements.value = elements.value.filter(el => el.id !== id)
  if (selectedElement.value?.id === id) {
    selectedElement.value = null
  }
}

// 选择元素
const selectElement = (element) => {
  selectedElement.value = element
}

// 撤销
const undo = () => {
  if (canUndo.value) {
    historyStep.value--
    elements.value = JSON.parse(JSON.stringify(history.value[historyStep.value]))
    selectedElement.value = null
  }
}

// 重做
const redo = () => {
  if (canRedo.value) {
    historyStep.value++
    elements.value = JSON.parse(JSON.stringify(history.value[historyStep.value]))
    selectedElement.value = null
  }
}

// 清空
const clear = () => {
  if (confirm('确定要清空画布吗？')) {
    saveHistory()
    elements.value = []
    selectedElement.value = null
  }
}

// 导出 PNG
const exportPNG = () => {
  if (!canvasRef.value) return
  canvasRef.value.exportPNG()
}

// 重置缩放
const resetZoom = () => {
  if (canvasRef.value) {
    canvasRef.value.resetZoom()
  }
}

// 初始化历史记录
watch(elements, () => {
  // 自动保存历史记录（防抖处理）
}, { deep: true })

// 初始保存
saveHistory()
</script>