// organic：不规则园区几何工具——谐波半径曲线、闭合有机面、带状道路几何
// 目的：替换原先所有正圆（湖/环湖步道/环路/圆形喷泉），让园区呈现自然生长的不规则轮廓
import * as THREE from 'three'

export interface Point2 {
  x: number
  z: number
}

/**谐波项：[振幅, 角频率, 相位]，叠加后保证闭合（整数频率）且无对称感 */
export type Harmonic = [number, number, number]

export const LAKE_CENTER: Point2 = { x: 4, z: -2 }
export const LAKE_BASE_R = 19
export const LAKE_HARMONICS: Harmonic[] = [
  [2.5, 1, 1.0], // 一阶谐波让湖心偏移，避免"正圆湖"观感
  [4.2, 2, 0.6],
  [2.6, 3, 1.1],
  [1.4, 5, 0.3],
]
export const SHORE_OFFSET = 7 // 环湖步道中心线相对湖岸外扩

// 外环：不对称圆角矩形（超椭圆）边界，不再是同心圆
export const ROAD_WIDTH = 11
const ROAD_A = 104 // 东西半轴
const ROAD_B = 95 // 南北半轴（与东西不等长，避免正圆）
const ROAD_P = 0.72 // <1 时边线趋直、转角圆滑
const ROAD_WOBBLE: Harmonic[] = [
  [2.5, 2, 1.2],
  [2.0, 3, 0.4],
  [1.4, 5, 2.1],
]

/** 极角处的曲线半径（角度 0 指向 +Z） */
export function harmonicRadius(angle: number, base: number, harmonics: Harmonic[]): number {
  let r = base
  for (const [amp, freq, phase] of harmonics) r += amp * Math.sin(freq * angle + phase)
  return r
}

/** 生成闭合有机轮廓点（世界 XZ 平面） */
export function blobPoints(
  base: number,
  harmonics: Harmonic[],
  center: Point2 = { x: 0, z: 0 },
  count = 96,
): Point2[] {
  const points: Point2[] = []
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2
    const r = harmonicRadius(a, base, harmonics)
    points.push({ x: center.x + r * Math.sin(a), z: center.z + r * Math.cos(a) })
  }
  return points
}

export const lakeOutline = (count = 96) => blobPoints(LAKE_BASE_R, LAKE_HARMONICS, LAKE_CENTER, count)
export const lakesideOutline = (count = 96) =>
  blobPoints(LAKE_BASE_R + SHORE_OFFSET, LAKE_HARMONICS, LAKE_CENTER, count)
/** 外环在指定极角处的点（角度 0 指向 +Z） */
export function roadPointAt(angle: number): Point2 {
  const s = Math.sin(angle)
  const c = Math.cos(angle)
  const squircle = (v: number, half: number) => half * Math.sign(v) * Math.pow(Math.abs(v), ROAD_P)
  let wobble = 0
  for (const [amp, freq, phase] of ROAD_WOBBLE) wobble += amp * Math.sin(freq * angle + phase)
  return {
    x: squircle(s, ROAD_A) + wobble * s,
    z: squircle(c, ROAD_B) + wobble * c,
  }
}

export const roadCenterline = (count = 160): Point2[] =>
  Array.from({ length: count }, (_, i) => roadPointAt((i / count) * Math.PI * 2))

/**
 * 由 XZ 轮廓点生成水平平面几何。
 * Shape 在 XY 平面，绕 X 轴 -90° 后 shape.y → 世界 -z，故写入 (x, -z)。
 */
export function flatShapeGeometry(points: Point2[]): THREE.ShapeGeometry {
  const shape = new THREE.Shape()
  points.forEach((p, i) => (i === 0 ? shape.moveTo(p.x, -p.z) : shape.lineTo(p.x, -p.z)))
  shape.closePath()
  return new THREE.ShapeGeometry(shape, 24)
}

/**
 * 带状道路几何：沿路径点向两侧扩宽生成连续带，UV 的 V 按累计弧长/贴图长度推进，
 * 使沥青贴图上的车道虚线始终顺着道路走向（闭合时首尾自动衔接）。
 */
export function ribbonGeometry(
  points: Point2[],
  width: number,
  closed: boolean,
  tileLength = 12,
  y = 0,
): THREE.BufferGeometry {
  const n = points.length
  const total = closed ? n + 1 : n
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  let distance = 0

  for (let i = 0; i < total; i++) {
    const idx = i % n
    const p = points[idx]
    const prev = points[(i - 1 + n) % n]
    const next = points[(i + 1) % n]
    const from = closed ? prev : points[Math.max(0, i - 1)]
    const to = closed ? next : points[Math.min(n - 1, i + 1)]

    // 相邻两段的单位方向；开放曲线端点退化为同向，避免零向量
    let d0x = p.x - from.x
    let d0z = p.z - from.z
    let d1x = to.x - p.x
    let d1z = to.z - p.z
    if (!closed && i === 0) {
      d0x = d1x
      d0z = d1z
    }
    if (!closed && i === n - 1) {
      d1x = d0x
      d1z = d0z
    }
    const l0 = Math.hypot(d0x, d0z) || 1
    const l1 = Math.hypot(d1x, d1z) || 1
    const u0x = d0x / l0
    const u0z = d0z / l0
    const u1x = d1x / l1
    const u1z = d1z / l1

    // 角平分线法向，并按斜接系数补偿转弯处宽度（限制 2.2 倍防尖刺）
    const sx = u0x + u1x
    const sz = u0z + u1z
    const sl = Math.hypot(sx, sz) || 1
    const nx = sz / sl
    const nz = -sx / sl
    const cosHalf = Math.max(nx * u1z - nz * u1x, 0.45)
    const half = (width / 2) * Math.min(1 / cosHalf, 2.2)

    if (i > 0) distance += Math.hypot(p.x - points[(i - 1) % n].x, p.z - points[(i - 1) % n].z)
    const v = distance / tileLength

    positions.push(p.x + nx * half, y, p.z + nz * half)
    positions.push(p.x - nx * half, y, p.z - nz * half)
    uvs.push(0, v, 1, v)

    if (i > 0) {
      const a = (i - 1) * 2
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
