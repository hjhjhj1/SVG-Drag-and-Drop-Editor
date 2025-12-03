<template>
  <div class="h-12 bg-white border-t border-gray-300 flex items-center px-6 justify-between">
    <div class="flex items-center gap-8">
      <div class="flex items-center gap-2">
        <span class="text-sm text-gray-600">房间数量:</span>
        <span class="text-sm font-semibold text-gray-900">{{ rooms.length }}</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-sm text-gray-600">总面积:</span>
        <span class="text-sm font-semibold text-gray-900">{{ totalArea.toFixed(2) }} m²</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-sm text-gray-600">总周长:</span>
        <span class="text-sm font-semibold text-gray-900">{{ totalPerimeter.toFixed(2) }} m</span>
      </div>
    </div>
    <div class="flex items-center gap-4">
      <div class="flex items-center gap-2" v-if="selectedRoom">
        <span class="text-sm text-gray-600">当前房间:</span>
        <span class="text-sm font-semibold text-blue-600">
          面积 {{ selectedRoom.area.toFixed(2) }} m², 周长 {{ selectedRoom.perimeter.toFixed(2) }} m
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, inject, watch } from 'vue'
import { calculateRooms, simplifyWalls } from '../utils/areaCalculator'

const walls = inject('walls', ref([]))
const rooms = ref([])
const totalArea = ref(0)
const totalPerimeter = ref(0)
const selectedRoom = ref(null)

// 监听墙体变化，实时计算面积
watch(walls, (newWalls) => {
  if (newWalls.length < 3) {
    rooms.value = []
    totalArea.value = 0
    totalPerimeter.value = 0
    return
  }

  const simplified = simplifyWalls(newWalls)
  const calculatedRooms = calculateRooms(simplified)
  
  rooms.value = calculatedRooms
  
  totalArea.value = calculatedRooms.reduce((sum, room) => sum + room.area, 0)
  totalPerimeter.value = calculatedRooms.reduce((sum, room) => sum + room.perimeter, 0)
}, { deep: true })
</script>