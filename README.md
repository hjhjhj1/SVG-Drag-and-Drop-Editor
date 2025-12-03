# SVG-Drag-and-Drop-Editor
打造可画户型图的 SVG 拖拽编辑器
技术
Vue 3.4+ <script setup>
图形全部用 SVG 渲染，拖拽用 @vueuse/gesture
面积计算用 Turf.js
状态管理 provide/inject
样式 Tailwind CSS

左侧工具栏：墙体、门、窗、床、沙发、桌椅 6 种图元
点击或拖拽到画布创建的 SVG 元素，可再次拖拽移动
墙体自动吸附端点（阈值 8 px）
底部实时显示：房间面积（闭合墙体内部）、周长
顶部操作栏：撤销 ↶、重做 ↷、清空、导出 PNG
缩放画布：滚轮缩放 + 按钮 1:1 复位
