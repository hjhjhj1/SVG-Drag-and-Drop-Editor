<template>
  <g v-if="element.type === 'table'" v-drag="drag">
    <!-- 桌子 -->
    <rect 
      :x="element.x - 30" 
      :y="element.y - 20" 
      width="60" 
      height="40" 
      fill="#f59e0b" 
      stroke="#92400e" 
      stroke-width="2" 
    />
    <!-- 桌腿 -->
    <rect 
      :x="element.x - 25" 
      :y="element.y + 20" 
      width="8" 
      height="20" 
      fill="#d97706" 
      stroke="#92400e" 
      stroke-width="1" 
    />
    <rect 
      :x="element.x + 17" 
      :y="element.y + 20" 
      width="8" 
      height="20" 
      fill="#d97706" 
      stroke="#92400e" 
      stroke-width="1" 
    />
    <!-- 椅子 -->
    <rect 
      :x="element.x + 40" 
      :y="element.y - 15" 
      width="25" 
      height="25" 
      fill="#ef4444" 
      stroke="#7f1d1d" 
      stroke-width="2" 
    />
    <rect 
      :x="element.x + 43" 
      :y="element.y + 10" 
      width="6" 
      height="15" 
      fill="#dc2626" 
      stroke="#7f1d1d" 
      stroke-width="1" 
    />
    <rect 
      :x="element.x + 56" 
      :y="element.y + 10" 
      width="6" 
      height="15" 
      fill="#dc2626" 
      stroke="#7f1d1d" 
      stroke-width="1" 
    />
  </g>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'
import { useDrag } from '@vueuse/gesture'

const props = defineProps({
  element: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update', 'delete'])

// 拖拽移动桌椅
const drag = useDrag(({ movement: [mx, my] }) => {
  const updatedElement = {
    ...props.element,
    x: props.element.x + mx,
    y: props.element.y + my
  }
  emit('update', updatedElement)
})
</script>
