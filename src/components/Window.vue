<template>
  <g v-if="element.type === 'window'" v-drag="drag">
    <rect 
      :x="element.x - 30" 
      :y="element.y - 15" 
      width="60" 
      height="30" 
      fill="#dbeafe" 
      stroke="#1e40af" 
      stroke-width="2" 
    />
    <line 
      :x1="element.x" 
      :y1="element.y - 15" 
      :x2="element.x" 
      :y2="element.y + 15" 
      stroke="#1e40af" 
      stroke-width="2" 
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

// 拖拽移动窗
const drag = useDrag(({ movement: [mx, my] }) => {
  const updatedElement = {
    ...props.element,
    x: props.element.x + mx,
    y: props.element.y + my
  }
  emit('update', updatedElement)
})
</script>
