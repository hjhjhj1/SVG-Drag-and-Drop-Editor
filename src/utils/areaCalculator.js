import * as turf from '@turf/turf'

/**
 * 检测闭合区域并计算面积和周长
 * @param {Array} walls - 墙体数组
 * @returns {Array} 闭合区域数组，每个区域包含 area 和 perimeter
 */
export const calculateRooms = (walls) => {
  if (walls.length < 3) return []

  // 构建邻接表
  const adjacency = new Map()
  const points = new Map()

  // 收集所有端点并构建邻接关系
  walls.forEach(wall => {
    const startKey = `${wall.x1},${wall.y1}`
    const endKey = `${wall.x2},${wall.y2}`

    if (!points.has(startKey)) {
      points.set(startKey, { x: wall.x1, y: wall.y1 })
    }
    if (!points.has(endKey)) {
      points.set(endKey, { x: wall.x2, y: wall.y2 })
    }

    if (!adjacency.has(startKey)) adjacency.set(startKey, [])
    if (!adjacency.has(endKey)) adjacency.set(endKey, [])

    adjacency.get(startKey).push(endKey)
    adjacency.get(endKey).push(startKey)
  })

  const rooms = []
  const visitedEdges = new Set()

  // 寻找所有闭合环
  walls.forEach((wall, wallIndex) => {
    const startKey = `${wall.x1},${wall.y1}`
    const endKey = `${wall.x2},${wall.y2}`

    // 检查此墙体是否已被访问
    const edgeKey1 = `${startKey}-${endKey}`
    const edgeKey2 = `${endKey}-${startKey}`
    if (visitedEdges.has(edgeKey1) || visitedEdges.has(edgeKey2)) {
      return
    }

    // 尝试构建环
    const ring = buildRing(wall, adjacency, visitedEdges, points)
    if (ring && ring.length >= 3) {
      // 转换为 Turf.js 的坐标格式
      const coordinates = ring.map(p => [p.x, p.y])
      // 闭合环
      coordinates.push(coordinates[0])

      try {
        const polygon = turf.polygon([coordinates])
        const area = turf.area(polygon)
        const perimeter = turf.length(polygon)

        // 只保留面积为正的区域（过滤掉外部区域）
        if (area > 0.1) {
          rooms.push({
            area: area / 10000, // 转换为平方米（假设单位是厘米）
            perimeter: perimeter / 100, // 转换为米
            coordinates
          })
        }
      } catch (error) {
        console.warn('无法计算多边形面积:', error)
      }
    }
  })

  return rooms
}

/**
 * 尝试构建闭合环
 */
const buildRing = (startWall, adjacency, visitedEdges, points) => {
  const startKey = `${startWall.x1},${startWall.y1}`
  const endKey = `${startWall.x2},${startWall.y2}`

  const ring = [points.get(startKey), points.get(endKey)]
  let currentKey = endKey
  let previousKey = startKey

  visitedEdges.add(`${startKey}-${endKey}`)

  while (currentKey !== startKey && ring.length < walls.length * 2) {
    const neighbors = adjacency.get(currentKey) || []
    let nextKey = null

    // 找到下一个未访问的邻居
    for (const neighbor of neighbors) {
      if (neighbor === previousKey) continue

      const edgeKey = `${currentKey}-${neighbor}`
      if (!visitedEdges.has(edgeKey)) {
        nextKey = neighbor
        break
      }
    }

    if (!nextKey) break

    visitedEdges.add(`${currentKey}-nextKey`)
    ring.push(points.get(nextKey))
    previousKey = currentKey
    currentKey = nextKey
  }

  // 检查是否形成闭合环
  if (currentKey === startKey && ring.length >= 3) {
    return ring
  }

  // 回溯，移除已标记的边
  for (let i = 0; i < ring.length - 1; i++) {
    const key1 = `${ring[i].x},${ring[i].y}`
    const key2 = `${ring[i + 1].x},${ring[i + 1].y}`
    visitedEdges.delete(`${key1}-${key2}`)
  }

  return null
}

/**
 * 简化墙体数据（用于计算）
 */
export const simplifyWalls = (walls) => {
  return walls.map(wall => ({
    x1: Math.round(wall.x1),
    y1: Math.round(wall.y1),
    x2: Math.round(wall.x2),
    y2: Math.round(wall.y2)
  }))
}