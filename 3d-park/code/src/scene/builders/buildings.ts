// buildings：楼宇建模——每栋楼由 parkConfig.blocks 的若干错落体块拼成（L 形/裙楼+塔楼/台阶形），
// 立面使用 1024px 高清贴图并按物理尺寸缩放 UV（整园只共享两张贴图，避免逐楼重复上传显存）
import * as THREE from 'three'
import { parkConfig, type Building, type BuildingBlock, type BuildingStyle } from '../../config/parkConfig'
import glassFacadeUrl from '../../assets/textures/facade-glass.jpg'
import stoneFacadeUrl from '../../assets/textures/facade-stone.jpg'

/** 一张贴图对应的物理尺寸：玻璃 16 格窗 / 石材 6 格窗，按 3m 开间 × 3.6m 层高折算 */
const TILE: Record<BuildingStyle, { w: number; h: number }> = {
  glass: { w: 48, h: 57.6 },
  stone: { w: 18, h: 21.6 },
}

function loadFacade(url: string): THREE.Texture {
  const tex = new THREE.TextureLoader().load(url)
  tex.colorSpace = THREE.SRGBColorSpace
  // 镜像平铺：相邻 tile 首尾相接，消除 AI 生成贴图边缘不完全一致的接缝
  tex.wrapS = THREE.MirroredRepeatWrapping
  tex.wrapT = THREE.MirroredRepeatWrapping
  tex.anisotropy = 8
  return tex
}

const facadeMaps: Record<BuildingStyle, THREE.Texture> = {
  glass: loadFacade(glassFacadeUrl),
  stone: loadFacade(stoneFacadeUrl),
}

const facadeMats: Record<BuildingStyle, THREE.MeshStandardMaterial> = {
  glass: new THREE.MeshStandardMaterial({
    map: facadeMaps.glass,
    roughness: 0.3,
    // 无环境贴图时高 metalness 会让玻璃发黑，压低金属度保留通透感
    metalness: 0.12,
  }),
  stone: new THREE.MeshStandardMaterial({
    map: facadeMaps.stone,
    roughness: 0.82,
    metalness: 0.04,
  }),
}

const roofMats: Record<BuildingStyle, THREE.MeshStandardMaterial> = {
  glass: new THREE.MeshStandardMaterial({ color: 0x4a5d69, roughness: 0.75, metalness: 0.25 }),
  stone: new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 0.9 }),
}

/** 女儿墙 / 屋檐压边：略大于屋面的深色薄板，显著提升楼体轮廓的清晰度 */
const parapetMat = new THREE.MeshStandardMaterial({ color: 0x5a6873, roughness: 0.8, metalness: 0.15 })
const equipmentMat = new THREE.MeshStandardMaterial({ color: 0xb9bec2, roughness: 0.7, metalness: 0.2 })

/**
 * 按体块物理尺寸缩放 BoxGeometry 六个面的 UV，使窗格密度在所有楼体上保持一致。
 * BoxGeometry 顶点顺序：+x/-x/+y/-y/+z/-z，每面 4 个顶点（共 24 个）。
 */
function scaleBoxUV(geo: THREE.BoxGeometry, w: number, h: number, d: number, style: BuildingStyle): void {
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute
  const { w: tileW, h: tileH } = TILE[style]
  const repeat: [number, number][] = [
    [d / tileW, h / tileH],
    [d / tileW, h / tileH],
    [1, 1],
    [1, 1],
    [w / tileW, h / tileH],
    [w / tileW, h / tileH],
  ]
  for (let face = 0; face < 6; face++) {
    for (let i = 0; i < 4; i++) {
      const idx = face * 4 + i
      uv.setXY(idx, uv.getX(idx) * repeat[face][0], uv.getY(idx) * repeat[face][1])
    }
  }
  uv.needsUpdate = true
}

/** 每栋楼独立材质实例（贴图仍共享），保证告警高亮只作用于单栋楼 */
interface BuildingMaterials {
  side: THREE.MeshStandardMaterial
  roof: THREE.MeshStandardMaterial
}

function createMaterials(style: BuildingStyle): BuildingMaterials {
  return { side: facadeMats[style].clone(), roof: roofMats[style].clone() }
}

/** 生成一个体块（含屋檐压边与屋顶设备），加入该楼的 Group */
function addBlock(
  group: THREE.Group,
  block: BuildingBlock,
  building: Building,
  mats: BuildingMaterials,
): void {
  const { w, d, h } = block
  const baseY = block.y ?? 0
  const style = building.style
  const geo = new THREE.BoxGeometry(w, h, d)
  scaleBoxUV(geo, w, h, d, style)
  // Box 材质顺序：+x/-x/+y/-y/+z/-z（侧面贴立面、顶/底用屋面素色）
  const mesh = new THREE.Mesh(geo, [
    mats.side, mats.side,
    mats.roof, mats.roof,
    mats.side, mats.side,
  ])
  mesh.position.set(block.dx, baseY + h / 2, block.dz)
  if (block.rot) mesh.rotation.y = block.rot
  mesh.castShadow = true
  mesh.receiveShadow = true
  mesh.userData.buildingId = building.id // T4 拾取入口
  mesh.userData.tintable = true // M6 告警仅高亮楼体主材质
  group.add(mesh)

  // 女儿墙：四条细边围成屋面轮廓（不遮住浅色屋面），体块旋转时整体绕自身中心转
  if (baseY === 0 && h >= 6) {
    const rim = new THREE.Group()
    rim.position.set(block.dx, baseY + h + 0.25, block.dz)
    if (block.rot) rim.rotation.y = block.rot
    const t = 0.35
    const strips: [number, number, number, number][] = [
      [w + t, t, 0, d / 2],
      [w + t, t, 0, -d / 2],
      [t, d + t, w / 2, 0],
      [t, d + t, -w / 2, 0],
    ]
    for (const [sw, sd, sx, sz] of strips) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.5, sd), parapetMat)
      strip.position.set(sx, 0, sz)
      strip.castShadow = true
      rim.add(strip)
    }
    rim.userData.buildingId = building.id
    group.add(rim)

    // 石材楼顶放一组低矮设备箱，打破"平顶盒子"的观感
    if (style === 'stone' && w >= 12) {
      const unit = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(w * 0.28, 5), 1.6, Math.min(d * 0.35, 4)),
        equipmentMat,
      )
      unit.position.set(block.dx - w * 0.18, baseY + h + 1.0, block.dz - d * 0.12)
      if (block.rot) unit.rotation.y = block.rot
      unit.castShadow = true
      unit.userData.buildingId = building.id
      group.add(unit)
    }
  }
}

export function buildBuildings(scene: THREE.Scene): void {
  const root = new THREE.Group()
  root.name = 'buildings'

  for (const building of parkConfig.buildings) {
    const group = new THREE.Group()
    group.name = `building-${building.id}`
    group.position.set(building.position.x, 0, building.position.z)
    group.userData.buildingId = building.id

    const blocks: BuildingBlock[] = building.blocks ?? [
      { dx: 0, dz: 0, w: building.size.w, d: building.size.d, h: building.size.h },
    ]
    const mats = createMaterials(building.style)
    for (const block of blocks) addBlock(group, block, building, mats)
    root.add(group)
  }

  scene.add(root)
}
