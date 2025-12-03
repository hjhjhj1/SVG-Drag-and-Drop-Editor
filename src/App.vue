<template>
  <div class="w-screen h-screen flex flex-col">
    <!-- 顶部操作栏 -->
    <ToolbarTop />
    
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧工具栏 -->
      <Toolbar />
      
      <!-- 画布区域 -->
      <Canvas />
    </div>
    
    <!-- 底部状态栏 -->
    <StatusBar />
  </div>
</template>

<script setup>
import { ref, reactive, provide } from 'vue'
import Toolbar from './components/Toolbar.vue'
import Canvas from './components/Canvas.vue'
import ToolbarTop from './components/ToolbarTop.vue'
import StatusBar from './components/StatusBar.vue'

// 全局状态
const scale = ref(1)
const offsetX = ref(0)
const offsetY = ref(0)
const svgCanvas = ref(null)
const canvasContainer = ref(null)

// 图元数据
const walls = reactive([])
const furniture = reactive([])
let wallIdCounter = 0
let furnitureIdCounter = 0

// 提供状态给子组件
provide('scale', scale)
provide('offsetX', offsetX)
provide('offsetY', offsetY)
provide('svgCanvas', svgCanvas)
provide('canvasContainer', canvasContainer)
provide('walls', walls)
provide('furniture', furniture)
provide('wallIdCounter', () => ++wallIdCounter)
provide('furnitureIdCounter', () => ++furnitureIdCounter)
</script>