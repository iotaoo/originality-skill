// cameraFly：相机飞行补间——flyToBuilding 1s 内平滑飞至楼宇聚焦位（F2 验收线），flyToOverview 回总览（F1）
import * as THREE from 'three'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { parkConfig } from '../../config/parkConfig'

const FLY_DURATION = 1 // 秒（验收：1s 内平滑飞至）

/** easeInOutCubic：先缓后急再缓的平滑曲线 */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

const OVERVIEW_POSITION = new THREE.Vector3(118, 96, 205)
const OVERVIEW_TARGET = new THREE.Vector3(0, 10, 0)

export class CameraFlyController {
  private controls: OrbitControls
  private camera: THREE.PerspectiveCamera
  private fromPos = new THREE.Vector3()
  private toPos = new THREE.Vector3()
  private fromTarget = new THREE.Vector3()
  private toTarget = new THREE.Vector3()
  private elapsed = 0
  private flying = false

  constructor(camera: THREE.PerspectiveCamera, controls: OrbitControls) {
    this.camera = camera
    this.controls = controls
  }

  get isFlying(): boolean {
    return this.flying
  }

  /** 飞至指定楼宇：目标点取楼体中部，相机停在南向楼前（距离随楼高自适应） */
  flyToBuilding(buildingId: string): boolean {
    const building = parkConfig.buildings.find((b) => b.id === buildingId)
    if (!building) return false

    const { x, z } = building.position
    const h = building.size.h
    const target = new THREE.Vector3(x, h * 0.55, z)
    const distance = Math.max(h * 1.3, 34)
    const position = new THREE.Vector3(x, h * 0.75, z + distance)

    this.begin(position, target)
    return true
  }

  /** 回总览视角（F1 基准位） */
  flyToOverview(): void {
    this.begin(OVERVIEW_POSITION.clone(), OVERVIEW_TARGET.clone())
  }

  private begin(position: THREE.Vector3, target: THREE.Vector3): void {
    this.fromPos.copy(this.camera.position)
    this.toPos.copy(position)
    this.fromTarget.copy(this.controls.target)
    this.toTarget.copy(target)
    this.elapsed = 0
    this.flying = true
    this.controls.enabled = false // 飞行中禁用手动交互，避免补间被打断
  }

  /** 每帧推进补间，结束后恢复 controls（由 SceneEngine 渲染循环调用） */
  update(delta: number): void {
    if (!this.flying) return
    this.elapsed += delta
    const t = Math.min(this.elapsed / FLY_DURATION, 1)
    const k = easeInOutCubic(t)

    this.camera.position.lerpVectors(this.fromPos, this.toPos, k)
    this.controls.target.lerpVectors(this.fromTarget, this.toTarget, k)
    this.controls.update()

    if (t >= 1) {
      this.flying = false
      this.controls.enabled = true
    }
  }
}
