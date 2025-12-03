<template>
  <g v-if="element.type === 'door'" v-drag="drag">
    <rect 
      :x="element.x - 20" 
      :y="element.y - 10" 
      width="40" 
      height="20" 
      fill="#d97706" 
      stroke="#78350f" 
      stroke-width="2" 
    />
    <circle 
      :cx="element.x + 15" 
      :cy="element.y" 
      r="3" 
      fill="#78350f" 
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

// 拖拽移动门
const drag = useDrag(({ movement: [mx, my] }) => {
  const updatedElement = {
    ...props.element,
    x: props.element.x + mx,
    y: props.element.y + my
  }
  emit('update', updatedElement)
})
</script>
