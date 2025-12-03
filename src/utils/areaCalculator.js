import * as turf from '@turf/turf'

// 计算房间面积（假设墙体形成闭合多边形）
export const calculateRoomArea = (elements) => {
  // 过滤出墙体元素
  const walls = elements.filter(el => el.type === 'wall')
  
  if (walls.length < 3) {
    return 0 // 至少需要 3 面墙才能形成闭合区域
  }
  
  // 提取墙体的端点
  const wallPoints = walls.flatMap(wall => {
    const angle = wall.rotation * Math.PI / 180
    const halfWidth = wall.width / 2
    const halfHeight = wall.height / 2
    
    // 计算墙体四个角的坐标
    const corners = [
      {
        x: wall.x + Math.cos(angle) * halfWidth - Math.sin(angle) * halfHeight,
        y: wall.y + Math.sin(angle) * halfWidth + Math.cos(angle) * halfHeight
      },
      {
        x: wall.x + Math.cos(angle) * halfWidth + Math.sin(angle) * halfHeight,
        y: wall.y + Math.sin(angle) * halfWidth - Math.cos(angle) * halfHeight
      },
      {
        x: wall.x - Math.cos(angle) * halfWidth + Math.sin(angle) * halfHeight,
        y: wall.y - Math.sin(angle) * halfWidth - Math.cos(angle) * halfHeight
      },
      {
        x: wall.x - Math.cos(angle) * halfWidth - Math.sin(angle) * halfHeight,
        y: wall.y - Math.sin(angle) * halfWidth + Math.cos(angle) * halfHeight
      }
    ]
    
    return corners
  })
  
  // 尝试创建多边形并计算面积
  try {
    // 简化点集，去除重复点
    const uniquePoints = Array.from(new Map(wallPoints.map(p => [`${p.x.toFixed(2)},${p.y.toFixed(2)}`, p])).values())
    
    if (uniquePoints.length < 3) {
      return 0
    }
    
    // 创建多边形
    const polygon = turf.polygon([
      uniquePoints.map(p => [p.x, p.y])
    ])
    
    // 计算面积（转换为平方米，假设 1 像素 = 0.1 米）
    const areaInPixels = turf.area(polygon)
    const areaInMeters = areaInPixels * 0.01 // 1px = 0.1m, 所以 1px² = 0.01m²
    
    return Math.abs(areaInMeters) // 确保面积为正数
  } catch (error) {
    console.error('面积计算错误:', error)
    return 0
  }
}

// 计算房间周长
export const calculateRoomPerimeter = (elements) => {
  // 过滤出墙体元素
  const walls = elements.filter(el => el.type === 'wall')
  
  if (walls.length === 0) {
    return 0
  }
  
  // 计算所有墙体的总长度
  let totalLength = 0
  
  walls.forEach(wall => {
    // 墙体的长度是其宽度（假设墙体是长方形，长度为 width）
    totalLength += wall.width
  })
  
  // 转换为米（假设 1 像素 = 0.1 米）
  return totalLength * 0.1
}

// 检测墙体端点是否需要吸附
export const snapToWallEndpoint = (x, y, walls, threshold = 8) => {
  for (const wall of walls) {
    const angle = wall.rotation * Math.PI / 180
    const halfWidth = wall.width / 2
    const halfHeight = wall.height / 2
    
    // 计算墙体的四个端点
    const endpoints = [
      {
        x: wall.x + Math.cos(angle) * halfWidth - Math.sin(angle) * halfHeight,
        y: wall.y + Math.sin(angle) * halfWidth + Math.cos(angle) * halfHeight
      },
      {
        x: wall.x + Math.cos(angle) * halfWidth + Math.sin(angle) * halfHeight,
        y: wall.y + Math.sin(angle) * halfWidth - Math.cos(angle) * halfHeight
      },
      {
        x: wall.x - Math.cos(angle) * halfWidth + Math.sin(angle) * halfHeight,
        y: wall.y - Math.sin(angle) * halfWidth - Math.cos(angle) * halfHeight
      },
      {
        x: wall.x - Math.cos(angle) * halfWidth - Math.sin(angle) * halfHeight,
        y: wall.y - Math.sin(angle) * halfWidth + Math.cos(angle) * halfHeight
      }
    ]
    
    // 检查距离
    for (const endpoint of endpoints) {
      const distance = Math.sqrt(
        Math.pow(x - endpoint.x, 2) + Math.pow(y - endpoint.y, 2)
      )
      
      if (distance <= threshold) {
        return { x: endpoint.x, y: endpoint.y }
      }
    }
  }
  
  return null // 没有找到需要吸附的端点
}