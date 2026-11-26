// PathMover：路径点循环运动驱动器，独立于建模代码，供车辆/行人等 actor 复用（工程约定：运动行为独立封装）
import * as THREE from 'three'
import type { Vector3Point } from '../../config/parkConfig'

/** 简化路径移动器：actor 沿闭合路径点匀速循环，车头朝向随切线（仅偏航角） */
export class PathMover {
  private object: THREE.Object3D
  private points: THREE.Vector3[]
  private speed: number
  private distance = 0
  private readonly segmentLengths: number[]
  private readonly totalLength: number

  /**
   * @param object       被驱动的物体（Mesh/Group）
   * @param points       闭合路径点（首尾自动衔接）
   * @param speed        线速度（单位/秒）
   * @param startOffset  初始沿路径的偏移距离（错开多个 actor）
   */
  constructor(object: THREE.Object3D, points: Vector3Point[], speed: number, startOffset = 0) {
    this.object = object
    this.speed = speed
    this.points = points.map((p) => new THREE.Vector3(p.x, p.y, p.z))
    this.segmentLengths = this.points.map((p, i) => {
      const next = this.points[(i + 1) % this.points.length]
      return p.distanceTo(next)
    })
    this.totalLength = this.segmentLengths.reduce((sum, len) => sum + len, 0)
    this.distance = startOffset % this.totalLength
    this.applyPose()
  }

  /** 按速度推进并在闭合路径上取位，同步朝向 */
  update(delta: number): void {
    this.distance = (this.distance + this.speed * delta) % this.totalLength
    this.applyPose()
  }

  /** 由累计距离反算所在线段与插值位置 */
  private applyPose(): void {
    let remaining = this.distance
    let index = 0
    while (remaining > this.segmentLengths[index]) {
      remaining -= this.segmentLengths[index]
      index = (index + 1) % this.segmentLengths.length
    }
    const current = this.points[index]
    const next = this.points[(index + 1) % this.points.length]
    const t = this.segmentLengths[index] === 0 ? 0 : remaining / this.segmentLengths[index]

    this.object.position.lerpVectors(current, next, t)

    // 朝向：面向切线方向（仅偏航）
    const dirX = next.x - current.x
    const dirZ = next.z - current.z
    if (dirX !== 0 || dirZ !== 0) {
      this.object.rotation.y = Math.atan2(dirX, dirZ)
    }
  }
}
