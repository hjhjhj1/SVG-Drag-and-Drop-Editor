<template>
  <g>
    <line 
      :x1="element.x1" 
      :y1="element.y1" 
      :x2="element.x2" 
      :y2="element.y2" 
      stroke="#1f2937" 
      stroke-width="5" 
      @click="select"
    />
    <!-- 端点手柄 -->
    <circle 
      v-if="selected" 
      :cx="element.x1" 
      :cy="element.y1" 
      r="6" 
      fill="#3b82f6" 
      stroke="white" 
      stroke-width="2" 
      v-drag="dragStartHandle" 
    />
    <circle 
      v-if="selected" 
      :cx="element.x2" 
      :cy="element.y2" 
      r="6" 
      fill="#3b82f6" 
      stroke="white" 
      stroke-width="2" 
      v-drag="dragEndHandle" 
    />
  </g>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import { useDrag } from '@vueuse/gesture'

const props = defineProps({
  element: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['update', 'delete'])

const selected = ref(false)

// 选择墙体
const select = () => {
  selected.value = true
}

// 拖拽起点手柄
const dragStartHandle = useDrag(({ movement: [mx, my] }) => {
  const updatedElement = {
    ...props.element,
    x1: props.element.x1 + mx,
    y1: props.element.y1 + my
  }
  emit('update', updatedElement)
})

// 拖拽终点手柄
const dragEndHandle = useDrag(({ movement: [mx, my] }) => {
  const updatedElement = {
    ...props.element,
    x2: props.element.x2 + mx,
    y2: props.element.y2 + my
  }
  emit('update', updatedElement)
})
</script>
