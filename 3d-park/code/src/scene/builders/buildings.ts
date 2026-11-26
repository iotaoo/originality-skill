// buildings：楼宇建模——按 parkConfig 生成 B01~B10（玻璃幕墙 / 浅灰石材 + 程序化窗格贴图），mesh.userData.buildingId 供 T4 拾取
import * as THREE from 'three'
import { parkConfig, type BuildingStyle } from '../../config/parkConfig'

/** 程序化窗格贴图：canvas 绘制楼体立面（底色 + 规则窗格），按楼层重复 */
function makeFacadeTexture(style: BuildingStyle, floors: number): THREE.CanvasTexture {
  const cols = 8
  const rows = floors
  const cell = 32
  const canvas = document.createElement('canvas')
  canvas.width = cols * cell
  canvas.height = rows * cell
  const ctx = canvas.getContext('2d')!

  if (style === 'glass') {
    ctx.fillStyle = '#c3d7e2' // 玻璃幕墙浅蓝基调
  } else {
    ctx.fillStyle = '#ded9ce' // 浅灰石材暖灰基调
  }
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // 窗格：清晨光线下部分窗户偏亮（确定性伪随机，按行列 hash）
      const lit = ((r * 31 + c * 17) % 7) < 2
      if (style === 'glass') {
        ctx.fillStyle = lit ? '#f0f8fc' : '#9fbccd'
      } else {
        ctx.fillStyle = lit ? '#f7f5ee' : '#b3aca0'
      }
      ctx.fillRect(c * cell + 6, r * cell + 6, cell - 12, cell - 16)
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

// 贴图已自带基调色，材质 color 用白色避免二次相乘导致楼体发暗
const SIDE_COLOR: Record<BuildingStyle, number> = {
  glass: 0xffffff,
  stone: 0xffffff,
}

export function buildBuildings(scene: THREE.Scene): void {
  const group = new THREE.Group()
  group.name = 'buildings'

  for (const building of parkConfig.buildings) {
    const facade = makeFacadeTexture(building.style, building.floors)
    // 立面贴图绕四侧（侧面材质用贴图，顶面用素色）；Box 材质顺序：+x/-x/+y/-y/+z/-z
    const sideMat = new THREE.MeshStandardMaterial({
      map: facade,
      color: SIDE_COLOR[building.style],
      roughness: building.style === 'glass' ? 0.35 : 0.85,
      metalness: building.style === 'glass' ? 0.35 : 0.05,
    })
    const roofMat = new THREE.MeshStandardMaterial({
      color: building.style === 'glass' ? 0x5a6f7d : 0x9a948a,
      roughness: 0.9,
    })
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(building.size.w, building.size.h, building.size.d),
      [sideMat, sideMat, roofMat, roofMat, sideMat, sideMat],
    )
    mesh.position.set(building.position.x, building.size.h / 2, building.position.z)
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.userData.buildingId = building.id // T4 拾取入口
    group.add(mesh)
  }

  scene.add(group)
}
