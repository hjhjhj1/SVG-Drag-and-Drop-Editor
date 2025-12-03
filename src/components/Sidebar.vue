<template>
  <aside class="w-20 bg-white shadow-sm border-r border-gray-200 flex flex-col py-4">
    <div class="flex-1 space-y-2 px-2">
      <!-- 墙体 -->
      <button
        @click="addElement('wall')"
        @mousedown.prevent="startDrag('wall')"
        class="w-full aspect-square rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all flex flex-col items-center justify-center space-y-1 p-2"
        title="墙体"
      >
        <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
        <span class="text-xs text-gray-600">墙体</span>
      </button>

      <!-- 门 -->
      <button
        @click="addElement('door')"
        @mousedown.prevent="startDrag('door')"
        class="w-full aspect-square rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all flex flex-col items-center justify-center space-y-1 p-2"
        title="门"
      >
        <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 11V9a2 2 0 00-2-2m2 4v4a2 2 0 104 0v-1m-4-3H9m2 0h4m-5 8v-1m4 1h4m-4-8V7a2 2 0 012-2h4a2 2 0 012 2v5m-6 4h6" />
        </svg>
        <span class="text-xs text-gray-600">门</span>
      </button>

      <!-- 窗 -->
      <button
        @click="addElement('window')"
        @mousedown.prevent="startDrag('window')"
        class="w-full aspect-square rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all flex flex-col items-center justify-center space-y-1 p-2"
        title="窗"
      >
        <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
        <span class="text-xs text-gray-600">窗</span>
      </button>

      <!-- 床 -->
      <button
        @click="addElement('bed')"
        @mousedown.prevent="startDrag('bed')"
        class="w-full aspect-square rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all flex flex-col items-center justify-center space-y-1 p-2"
        title="床"
      >
        <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <span class="text-xs text-gray-600">床</span>
      </button>

      <!-- 沙发 -->
      <button
        @click="addElement('sofa')"
        @mousedown.prevent="startDrag('sofa')"
        class="w-full aspect-square rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all flex flex-col items-center justify-center space-y-1 p-2"
        title="沙发"
      >
        <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
        </svg>
        <span class="text-xs text-gray-600">沙发</span>
      </button>

      <!-- 桌椅 -->
      <button
        @click="addElement('table')"
        @mousedown.prevent="startDrag('table')"
        class="w-full aspect-square rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all flex flex-col items-center justify-center space-y-1 p-2"
        title="桌椅"
      >
        <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
        <span class="text-xs text-gray-600">桌椅</span>
      </button>
    </div>

    <div class="px-2 py-3 border-t border-gray-200">
      <div class="text-xs text-gray-500 text-center">拖拽添加</div>
    </div>
  </aside>
</template>

<script setup>
import { defineEmits } from 'vue'

const emit = defineEmits(['add-element'])

const addElement = (type) => {
  emit('add-element', type)
}

const startDrag = (type) => {
  // 设置拖拽数据
  const event = window.event
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'copy'
    event.dataTransfer.setData('elementType', type)
  }
}
</script>