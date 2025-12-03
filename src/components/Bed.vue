<template>
  <g v-if="element.type === 'bed'" v-drag="drag">
    <rect 
      :x="element.x - 40" 
      :y="element.y - 60" 
      width="80" 
      height="120" 
      fill="#fecaca" 
      stroke="#991b1b" 
      stroke-width="2" 
    />
    <rect 
      :x="element.x - 45" 
      :y="element.y - 65" 
      width="90" 
      height="15" 
      fill="#fca5a5" 
      stroke="#991b1b" 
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

// 拖拽移动床
const drag = useDrag(({ movement: [mx, my] }) => {
  const updatedElement = {
    ...props.element,
    x: props.element.x + mx,
    y: props.element.y + my
  }
  emit('update', updatedElement)
})
</script>
