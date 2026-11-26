// alarmMarker：模拟告警演示（M6/A4）——随机选楼注入告警：高亮闪烁材质+红色扩散圆环标记；dismissAlarm 消退还原
import * as THREE from 'three'
import { parkConfig, type AlarmInstance } from '../../config/parkConfig'
import SceneEngine from '../SceneEngine'

const ALARM_COLOR = 0xe53935 // 语义色：告警红（SD-03 设计规范，红色仅告警态出现）

interface AlarmVisual {
  mats: THREE.MeshStandardMaterial[]
  originalEmissive: number[]
  originalIntensity: number[]
  ring: THREE.Mesh
  ringGeo: THREE.RingGeometry
  ringMat: THREE.MeshBasicMaterial
  updater: (delta: number) => void
}

/** 收集单栋楼的主楼体材质（多体块/共享贴图，但材质实例按楼独立） */
function collectBuildingMaterials(scene: THREE.Scene, buildingId: string): THREE.MeshStandardMaterial[] {
  const root = scene.getObjectByName('buildings')
  if (!root) return []
  const group = root.children.find((child) => child.userData.buildingId === buildingId)
  if (!group) return []
  const unique = new Set<THREE.MeshStandardMaterial>()
  group.traverse((obj) => {
    if (!obj.userData.tintable) return
    const mesh = obj as THREE.Mesh
    const list = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.Material[]
    for (const mat of list) {
      if (mat instanceof THREE.MeshStandardMaterial) unique.add(mat)
    }
  })
  return [...unique]
}

const activeAlarms: AlarmInstance[] = []
const alarmFloors = new Map<string, number>()
const visuals = new Map<string, AlarmVisual>()
let pulseRegistered = false

/** 注册一次全局脉冲循环：逐帧推进所有活动告警的动画 */
function registerPulseLoop(): void {
  if (pulseRegistered) return
  pulseRegistered = true
  SceneEngine.getInstance().appendUpdater((delta) => {
    visuals.forEach((v) => v.updater(delta))
  })
}

/** triggerMockAlarm（A4）：随机选楼+随机告警模板+随机楼层，返回告警实例 */
export function triggerMockAlarm(): AlarmInstance {
  registerPulseLoop()
  const engine = SceneEngine.getInstance()
  const scene = engine.getScene()

  const building = parkConfig.buildings[Math.floor(Math.random() * parkConfig.buildings.length)]
  const template = parkConfig.alarmTemplates[Math.floor(Math.random() * parkConfig.alarmTemplates.length)]
  const floor = 1 + Math.floor(Math.random() * building.floors)
  const instance: AlarmInstance = {
    id: `ALM-${Date.now().toString(36)}`,
    buildingId: building.id,
    type: template.type,
    time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
    status: 'active',
  }

  // 高亮闪烁：楼体材质 emissive 红色脉冲（保存原值以便还原）
  const mats = collectBuildingMaterials(scene, building.id)
  const originalEmissive = mats.map((m) => m.emissive.getHex())
  const originalIntensity = mats.map((m) => m.emissiveIntensity)
  mats.forEach((m) => {
    m.emissive.setHex(ALARM_COLOR)
  })

  // 红色扩散圆环标记：锚定楼顶，向外扩散并淡出循环
  const ringGeo = new THREE.RingGeometry(3.2, 4.4, 40)
  const ringMat = new THREE.MeshBasicMaterial({
    color: ALARM_COLOR,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  const ring = new THREE.Mesh(ringGeo, ringMat)
  ring.rotation.x = -Math.PI / 2
  ring.position.set(building.position.x, building.size.h + 2.5, building.position.z)
  scene.add(ring)

  let elapsed = 0
  const updater = (delta: number) => {
    elapsed += delta
    const pulse = 0.55 + 0.45 * Math.sin(elapsed * 7)
    mats.forEach((m) => {
      m.emissiveIntensity = pulse
    })
    const phase = (elapsed % 1.4) / 1.4
    const s = 1 + phase * 1.8
    ring.scale.set(s, s, 1)
    ringMat.opacity = 0.85 * (1 - phase)
  }

  visuals.set(instance.id, { mats, originalEmissive, originalIntensity, ring, ringGeo, ringMat, updater })
  activeAlarms.push(instance)
  alarmFloors.set(instance.id, floor)
  return instance
}

/** dismissAlarm（A4）：关闭告警——材质还原、标记消退移除 */
export function dismissAlarm(id: string): void {
  const visual = visuals.get(id)
  if (!visual) return
  visual.mats.forEach((m, i) => {
    m.emissive.setHex(visual.originalEmissive[i])
    m.emissiveIntensity = visual.originalIntensity[i]
  })
  SceneEngine.getInstance().getScene().remove(visual.ring)
  visual.ringGeo.dispose()
  visual.ringMat.dispose()
  visuals.delete(id)
  const instance = activeAlarms.find((a) => a.id === id)
  if (instance) {
    instance.status = 'dismissed'
  }
}

/** 告警楼层查询（面板展示用，与 triggerMockAlarm 时的随机楼层一致） */
export function getAlarmFloor(instanceId: string): number {
  return alarmFloors.get(instanceId) ?? 1
}
