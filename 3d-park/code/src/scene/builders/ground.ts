// ground：地面层建模——不规则景观湖、有机环路与支路、铺装广场、散布式树木
// 全部轮廓由 organic.ts 的谐波曲线生成，不再出现正圆/同心圆布局
import * as THREE from 'three'
import type { FrameUpdater } from '../SceneEngine'
import { parkConfig } from '../../config/parkConfig'
import lawnUrl from '../../assets/textures/lawn.jpg'
import roadUrl from '../../assets/textures/road.jpg'
import {
  LAKE_CENTER,
  LAKE_BASE_R,
  LAKE_HARMONICS,
  ROAD_WIDTH,
  harmonicRadius,
  blobPoints,
  flatShapeGeometry,
  lakeOutline,
  lakesideOutline,
  roadCenterline,
  roadPointAt,
  ribbonGeometry,
  type Point2,
} from './organic'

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

function loadGroundTexture(url: string, repeatX: number, repeatY: number): THREE.Texture {
  const tex = new THREE.TextureLoader().load(url)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.MirroredRepeatWrapping
  tex.wrapT = THREE.MirroredRepeatWrapping
  tex.repeat.set(repeatX, repeatY)
  tex.anisotropy = 8
  return tex
}

/** 到折线的最短距离（树木避让支路用） */
function distanceToPolyline(p: Point2, line: Point2[]): number {
  let min = Infinity
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i]
    const b = line[i + 1]
    const vx = b.x - a.x
    const vz = b.z - a.z
    const len2 = vx * vx + vz * vz || 1
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.z - a.z) * vz) / len2))
    min = Math.min(min, Math.hypot(p.x - (a.x + vx * t), p.z - (a.z + vz * t)))
  }
  return min
}

/** 从外环伸入各组楼群的弯曲支路：起点由外环曲线精确求得，保证与环路相连 */
const BRANCH_ROADS: Point2[][] = [
  [roadPointAt(0.2), { x: 28, z: 88 }, { x: 33, z: 72 }, { x: 30, z: 58 }, { x: 22, z: 46 }, { x: 14, z: 40 }],
  [roadPointAt(Math.PI), { x: 2, z: -86 }, { x: 2, z: -76 }],
  [roadPointAt(1.36), { x: 84, z: 18 }, { x: 76, z: 12 }, { x: 68, z: 8 }],
  [roadPointAt(-1.68), { x: -84, z: -8 }, { x: -72, z: -4 }, { x: -60, z: 2 }, { x: -54, z: 6 }],
]

/** 支路控制点加密成平滑曲线：避免折角处带状几何自交形成三角块 */
function smoothLine(points: Point2[], segments = 40): Point2[] {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(p.x, 0, p.z)),
    false,
    'centripetal',
  )
  return curve.getPoints(segments).map((p) => ({ x: p.x, z: p.z }))
}
const SMOOTH_BRANCH_ROADS = BRANCH_ROADS.map((line) => smoothLine(line))

export function buildGround(scene: THREE.Scene): FrameUpdater[] {
  const group = new THREE.Group()
  group.name = 'ground'
  const updaters: FrameUpdater[] = []

  // ── 草坪（高清草地贴图，镜像平铺消除接缝）─────────────
  const lawn = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 420),
    new THREE.MeshStandardMaterial({
      map: loadGroundTexture(lawnUrl, 18, 18),
      roughness: 1,
    }),
  )
  lawn.rotation.x = -Math.PI / 2
  lawn.receiveShadow = true
  group.add(lawn)

  // ── 道路材质：沥青贴图上的车道虚线沿带状 UV 走向 ──────
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: loadGroundTexture(roadUrl, 1, 1), // V 由 ribbonGeometry 按弧长生成
    roughness: 0.95,
  })
  const pavingMat = new THREE.MeshStandardMaterial({ color: 0xd6cdb6, roughness: 1 })
  const plazaMat = new THREE.MeshStandardMaterial({ color: 0xcfc7b2, roughness: 0.95 })

  const addFlat = (points: Point2[], mat: THREE.Material, y: number): THREE.Mesh => {
    const mesh = new THREE.Mesh(flatShapeGeometry(points), mat)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = y
    mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }
  const addRibbon = (points: Point2[], width: number, mat: THREE.Material, y: number, closed = false) => {
    const mesh = new THREE.Mesh(ribbonGeometry(points, width, closed, 12, y), mat)
    mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }

  // ── 不对称圆角矩形环路 + 四条弯曲支路 ─────────────────
  const ROAD_LOOP = roadCenterline(160)
  const ROAD_LOOP_CLOSED = [...ROAD_LOOP, ROAD_LOOP[0]]
  // 各地面层保持 0.02+ 的高度差，避免掠射角下深度穿插
  addRibbon(ROAD_LOOP, ROAD_WIDTH, asphaltMat, 0.09, true)
  const turnaroundMat = new THREE.MeshStandardMaterial({ color: 0xb9b4aa, roughness: 0.95 })
  const capGeo = new THREE.CircleGeometry(4.2, 24)
  for (const branch of SMOOTH_BRANCH_ROADS) {
    addRibbon(branch, 8.2, asphaltMat, 0.092)
    for (const p of [branch[0], branch[branch.length - 1]]) {
      const cap = new THREE.Mesh(capGeo, turnaroundMat)
      cap.rotation.x = -Math.PI / 2
      cap.position.set(p.x, 0.1, p.z)
      group.add(cap)
    }
  }

  // ── 湖岸浅滩 / 环湖步道 / 景观湖 ─────────────────────
  addFlat(
    blobPoints(LAKE_BASE_R + 2.5, LAKE_HARMONICS, LAKE_CENTER, 96),
    new THREE.MeshStandardMaterial({ color: 0xb9b79a, roughness: 1 }),
    0.03,
  )
  addRibbon(lakesideOutline(120), 5, pavingMat, 0.07, true)
  const lake = addFlat(
    lakeOutline(120),
    new THREE.MeshStandardMaterial({
      color: 0x3f9dc4,
      roughness: 0.12,
      metalness: 0.25,
    }),
    0.05,
  )
  lake.receiveShadow = false

  // ── 主楼前不规则铺装广场 ─────────────────────────────
  addFlat(
    blobPoints(12, [[2, 2, 0.4], [1.5, 3, 1.2]], { x: 2, z: -44 }, 64),
    plazaMat,
    0.02,
  )

  // ── 湖内偏心喷泉：不规则池体 + 水柱脉冲 ──────────────
  const poolPoints = blobPoints(3.4, [[0.8, 2, 0.5], [0.5, 3, 1.7]], { x: 9, z: 5 }, 48)
  const poolShape = new THREE.Shape()
  poolPoints.forEach((p, i) => (i === 0 ? poolShape.moveTo(p.x, -p.z) : poolShape.lineTo(p.x, -p.z)))
  poolShape.closePath()
  const pool = new THREE.Mesh(
    new THREE.ExtrudeGeometry(poolShape, {
      depth: 0.7,
      bevelEnabled: true,
      bevelSize: 0.25,
      bevelThickness: 0.2,
      bevelSegments: 2,
    }),
    new THREE.MeshStandardMaterial({ color: 0xe6ded0, roughness: 0.8 }),
  )
  pool.rotation.x = -Math.PI / 2
  pool.position.y = 0.12
  pool.castShadow = true
  group.add(pool)

  const fountainJet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.9, 6, 16),
    new THREE.MeshStandardMaterial({
      color: 0xe4f4fa,
      transparent: true,
      opacity: 0.75,
      roughness: 0.3,
    }),
  )
  fountainJet.position.set(9, 3.3, 5)
  group.add(fountainJet)
  updaters.push((delta) => {
    const s = 0.85 + 0.15 * Math.sin(performance.now() * 0.004)
    fountainJet.scale.set(s, 1, s)
    void delta
  })

  // ── 树木：散布式种植（避让湖/道路/楼体/广场），平滑树冠 ──
  const random = mulberry32(20261126)
  type TreeSpot = { x: number; z: number; s: number }
  const treeSpots: TreeSpot[] = []
  for (let attempt = 0; attempt < 2400 && treeSpots.length < 150; attempt++) {
    const x = (random() - 0.5) * 300
    const z = (random() - 0.5) * 300
    if (Math.abs(x) > 145 || Math.abs(z) > 145) continue

    const lx = x - LAKE_CENTER.x
    const lz = z - LAKE_CENTER.z
    const lakeR = harmonicRadius(Math.atan2(lx, lz), LAKE_BASE_R, LAKE_HARMONICS)
    if (Math.hypot(lx, lz) < lakeR + 11) continue

    if (distanceToPolyline({ x, z }, ROAD_LOOP_CLOSED) < ROAD_WIDTH / 2 + 4) continue
    if (SMOOTH_BRANCH_ROADS.some((line) => distanceToPolyline({ x, z }, line) < 6)) continue

    const onBuilding = parkConfig.buildings.some(
      (b) =>
        Math.abs(x - b.position.x) < b.size.w / 2 + 5 &&
        Math.abs(z - b.position.z) < b.size.d / 2 + 5,
    )
    if (onBuilding || Math.hypot(x - 2, z + 44) < 15) continue
    if (treeSpots.some((t) => Math.hypot(t.x - x, t.z - z) < 8.5)) continue

    treeSpots.push({ x, z, s: 0.75 + random() * 0.65 })
  }

  const trunkGeo = new THREE.CylinderGeometry(0.32, 0.46, 3.2, 8)
  const crownGeo = new THREE.IcosahedronGeometry(2.8, 1)
  const trunks = new THREE.InstancedMesh(
    trunkGeo,
    new THREE.MeshStandardMaterial({ color: 0x876844, roughness: 1 }),
    treeSpots.length,
  )
  const crowns = new THREE.InstancedMesh(
    crownGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }),
    treeSpots.length,
  )
  const greens = [0x5f9e4e, 0x74b35a, 0x4f8c48, 0x86bd63]
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const scale = new THREE.Vector3()
  const pos = new THREE.Vector3()
  treeSpots.forEach((spot, i) => {
    pos.set(spot.x, (3.2 * spot.s) / 2, spot.z)
    scale.setScalar(spot.s)
    trunks.setMatrixAt(i, m.compose(pos, q, scale))
    pos.set(spot.x, 3.2 * spot.s + 2.1 * spot.s, spot.z)
    scale.set(spot.s * 1.05, spot.s * 0.86, spot.s * 1.05) // 略扁的树冠，更自然
    crowns.setMatrixAt(i, m.compose(pos, q, scale))
    crowns.setColorAt(i, new THREE.Color(greens[i % greens.length]))
  })
  trunks.castShadow = true
  crowns.castShadow = true
  crowns.instanceMatrix.needsUpdate = true
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true
  group.add(trunks, crowns)

  scene.add(group)
  return updaters
}
