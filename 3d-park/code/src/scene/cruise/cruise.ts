// cruise：漫游巡航（M7/F5）——相机沿 parkConfig.cruisePath 8 点外圈高空闭环匀速环绕（叠加镜头模式），stop 经相机补间平滑回总览
import * as THREE from 'three'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { parkConfig } from '../../config/parkConfig'
import type { CameraFlyController } from '../controls/cameraFly'

/** 一圈巡航时长（秒）：外圈周长 ≈ 2π×95 ≈ 597m，约 15m/s 的观感速度 */
const CRUISE_DURATION = 40
/** 巡航视线锚点：园区中心略抬高，保证楼群与湖景入画 */
const CRUISE_LOOKAT = new THREE.Vector3(0, 20, 0)

export class CruiseController {
  private camera: THREE.PerspectiveCamera
  private controls: OrbitControls
  private fly: CameraFlyController
  private curve: THREE.CatmullRomCurve3
  private progress = 0
  private touring = false

  constructor(camera: THREE.PerspectiveCamera, controls: OrbitControls, fly: CameraFlyController) {
    this.camera = camera
    this.controls = controls
    this.fly = fly
    // 闭环曲线：8 个路径点平滑插值成环（数据全部来自 mock 配置，无硬编码）
    this.curve = new THREE.CatmullRomCurve3(
      parkConfig.cruisePath.map((p) => new THREE.Vector3(p.x, p.y, p.z)),
      true,
      'catmullrom',
      0.5,
    )
  }

  get isTouring(): boolean {
    return this.touring
  }

  /** 进入巡航：记录锚点、禁用手动交互，从最近路径点开始 */
  start(): void {
    if (this.touring) return
    this.touring = true
    this.controls.enabled = false
    this.controls.target.copy(CRUISE_LOOKAT)
    // 从离当前相机最近的路径参数起步，避免镜头跳变
    this.progress = this.nearestProgress()
  }

  /** 退出巡航：交还相机补间回总览（结束后由 CameraFlyController 恢复交互） */
  stop(): void {
    if (!this.touring) return
    this.touring = false
    this.fly.flyToOverview()
  }

  /** 由 SceneEngine 渲染循环逐帧调用：沿曲线匀速推进并看向锚点 */
  update(delta: number): void {
    if (!this.touring) return
    this.progress = (this.progress + delta / CRUISE_DURATION) % 1
    const pos = this.curve.getPointAt(this.progress)
    this.camera.position.copy(pos)
    this.camera.lookAt(CRUISE_LOOKAT)
  }

  /** 最近路径参数：比较各采样点与当前相机位置的距离 */
  private nearestProgress(): number {
    const camPos = this.camera.position
    let best = 0
    let bestDist = Infinity
    for (let i = 0; i < 64; i++) {
      const t = i / 64
      const d = camPos.distanceTo(this.curve.getPointAt(t))
      if (d < bestDist) {
        bestDist = d
        best = t
      }
    }
    return best
  }
}
