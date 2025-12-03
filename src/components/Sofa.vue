<template>
  <g v-if="element.type === 'sofa'" v-drag="drag">
    <rect 
      :x="element.x - 60" 
      :y="element.y - 30" 
      width="120" 
      height="60" 
      fill="#d8b4fe" 
      stroke="#5b21b6" 
      stroke-width="2" 
    />
    <rect 
      :x="element.x - 65" 
      :y="element.y - 25" 
      width="10" 
      height="50" 
      fill="#c4b5fd" 
      stroke="#5b21b6" 
      stroke-width="2" 
    />
    <rect 
      :x="element.x + 55" 
      :y="element.y - 25" 
      width="10" 
      height="50" 
      fill="#c4b5fd" 
      stroke="#5b21b6" 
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

// 拖拽移动沙发
const drag = useDrag(({ movement: [mx, my] }) => {
  const updatedElement = {
    ...props.element,
    x: props.element.x + mx,
    y: props.element.y + my
  }
  emit('update', updatedElement)
})
</script>
