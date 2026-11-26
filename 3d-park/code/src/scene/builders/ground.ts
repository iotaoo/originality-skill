// ground：地面层建模——草坪、环形道路、中轴林荫大道、景观湖+喷泉、树木（分组注释，元素与 ref-park-aerial.png 对标）
import * as THREE from 'three'
import type { FrameUpdater } from '../SceneEngine'

/** 确定性伪随机（mulberry32）：保证每次刷新树木分布一致，不用 Math.random */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 园区几何常量：湖半径 / 环路半径带 / 树木种植带（与 parkConfig 楼宇坐标一致的空间划分） */
const LAKE_RADIUS = 24
const LAKE_SHORE = 30 // 环湖步道外缘
const RING_ROAD_INNER = 93
const RING_ROAD_OUTER = 105

export function buildGround(scene: THREE.Scene): FrameUpdater[] {
  const group = new THREE.Group()
  group.name = 'ground'
  const updaters: FrameUpdater[] = []

  // ── 草坪 ─────────────────────────────────────────────
  const lawn = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 420),
    new THREE.MeshStandardMaterial({ color: 0xa8c877, roughness: 1 }),
  )
  lawn.rotation.x = -Math.PI / 2
  lawn.receiveShadow = true
  group.add(lawn)

  // ── 环形道路 ─────────────────────────────────────────
  const roadMaterial = new THREE.MeshStandardMaterial({ color: 0xb6b0a4, roughness: 0.95 })
  const ringRoad = new THREE.Mesh(
    new THREE.RingGeometry(RING_ROAD_INNER, RING_ROAD_OUTER, 96),
    roadMaterial,
  )
  ringRoad.rotation.x = -Math.PI / 2
  ringRoad.position.y = 0.02
  ringRoad.receiveShadow = true
  group.add(ringRoad)

  // ── 中轴林荫大道（南北向，湖两侧各一段）──────────────
  const axisNorth = new THREE.Mesh(new THREE.PlaneGeometry(14, 56), roadMaterial)
  axisNorth.rotation.x = -Math.PI / 2
  axisNorth.position.set(0, 0.02, -62)
  axisNorth.receiveShadow = true
  group.add(axisNorth)

  const axisSouth = new THREE.Mesh(new THREE.PlaneGeometry(14, 52), roadMaterial)
  axisSouth.rotation.x = -Math.PI / 2
  axisSouth.position.set(0, 0.02, 62)
  axisSouth.receiveShadow = true
  group.add(axisSouth)

  // ── 环湖步道 ─────────────────────────────────────────
  const lakesidePath = new THREE.Mesh(
    new THREE.RingGeometry(LAKE_RADIUS + 2, LAKE_SHORE, 64),
    new THREE.MeshStandardMaterial({ color: 0xd2c9b4, roughness: 1 }),
  )
  lakesidePath.rotation.x = -Math.PI / 2
  lakesidePath.position.y = 0.03
  lakesidePath.receiveShadow = true
  group.add(lakesidePath)

  // ── 中央景观湖 ───────────────────────────────────────
  const lake = new THREE.Mesh(
    new THREE.CircleGeometry(LAKE_RADIUS, 64),
    new THREE.MeshStandardMaterial({
      color: 0x4aa3c7,
      roughness: 0.15,
      metalness: 0.2,
      transparent: true,
      opacity: 0.92,
    }),
  )
  lake.rotation.x = -Math.PI / 2
  lake.position.y = 0.05
  group.add(lake)

  // ── 喷泉（水柱简易脉冲动画）─────────────────────────
  const fountainJet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 1.1, 7, 12),
    new THREE.MeshStandardMaterial({
      color: 0xdff1f8,
      transparent: true,
      opacity: 0.75,
      roughness: 0.3,
    }),
  )
  fountainJet.position.set(0, 3.5, 0)
  group.add(fountainJet)

  const fountainPool = new THREE.Mesh(
    new THREE.CylinderGeometry(4, 4.4, 0.8, 24),
    new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.8 }),
  )
  fountainPool.position.set(0, 0.4, 0)
  fountainPool.castShadow = true
  group.add(fountainPool)

  updaters.push((delta) => {
    // 喷泉水柱脉冲缩放
    const s = 0.85 + 0.15 * Math.sin(performance.now() * 0.004)
    fountainJet.scale.set(s, 1, s)
    void delta
  })

  // ── 树木（低面数 InstancedMesh：柱干 + 双色树冠成片分布）────
  const random = mulberry32(20261126)
  type TreeSpot = { x: number; z: number; s: number }
  const treeSpots: TreeSpot[] = []

  // 种植带：环湖步道外一圈 + 环路外圈两侧 + 楼间草坪
  const addRingSpots = (radius: number, count: number, jitter: number) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + random() * 0.25
      const r = radius + (random() - 0.5) * jitter
      treeSpots.push({ x: r * Math.sin(a), z: r * Math.cos(a), s: 0.75 + random() * 0.6 })
    }
  }
  addRingSpots(LAKE_SHORE + 6, 22, 6)
  addRingSpots(RING_ROAD_OUTER + 8, 32, 12)
  addRingSpots(72, 14, 18)

  const trunkGeo = new THREE.CylinderGeometry(0.4, 0.55, 3.2, 6)
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8a6743, roughness: 1 })
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeSpots.length)

  const crownGeo = new THREE.IcosahedronGeometry(3.0, 0)
  // 双色树冠各建一个精确容量的 InstancedMesh（避免未赋值矩阵集中在原点）
  const spotsA = treeSpots.filter((_, i) => i % 2 === 0)
  const spotsB = treeSpots.filter((_, i) => i % 2 === 1)
  const crowns = new THREE.InstancedMesh(
    crownGeo,
    new THREE.MeshStandardMaterial({ color: 0x5f9e4e, roughness: 1, flatShading: true }),
    spotsA.length,
  )
  const crowns2 = new THREE.InstancedMesh(
    crownGeo,
    new THREE.MeshStandardMaterial({ color: 0x74b35a, roughness: 1, flatShading: true }),
    spotsB.length,
  )

  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const scaleVec = new THREE.Vector3()
  const posVec = new THREE.Vector3()
  treeSpots.forEach((spot, i) => {
    posVec.set(spot.x, (3.2 * spot.s) / 2, spot.z)
    scaleVec.set(spot.s, spot.s, spot.s)
    trunks.setMatrixAt(i, m.compose(posVec, q, scaleVec))
  })
  const placeCrowns = (spots: typeof treeSpots, mesh: THREE.InstancedMesh) => {
    spots.forEach((spot, i) => {
      posVec.set(spot.x, 3.2 * spot.s + 2.0 * spot.s, spot.z)
      scaleVec.set(spot.s, spot.s, spot.s)
      mesh.setMatrixAt(i, m.compose(posVec, q, scaleVec))
    })
  }
  placeCrowns(spotsA, crowns)
  placeCrowns(spotsB, crowns2)
  trunks.castShadow = true
  crowns.castShadow = true
  crowns2.castShadow = true
  group.add(trunks, crowns, crowns2)

  scene.add(group)
  return updaters
}
