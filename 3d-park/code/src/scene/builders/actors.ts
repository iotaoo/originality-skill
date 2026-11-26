// actors：车辆与行人实例——车辆沿有机环路、行人沿不规则环湖步道循环，运动全部交给 PathMover
import * as THREE from 'three'
import type { FrameUpdater } from '../SceneEngine'
import { PathMover } from '../motion/pathMotion'
import { roadCenterline, lakesideOutline, type Point2 } from './organic'

/** 把 XZ 平面轮廓点抬升为 PathMover 使用的三维闭合路径 */
function toPath(points: Point2[], y: number) {
  return points.map((p) => ({ x: p.x, y, z: p.z }))
}

export function buildActors(scene: THREE.Scene): FrameUpdater[] {
  const group = new THREE.Group()
  group.name = 'actors'
  const updaters: FrameUpdater[] = []

  // ── 车辆：车体 + 车顶小盒，双色交替 ──────────────────
  const carColors = [0xd8dde2, 0x3e4a55, 0xb0b8bf, 0x7d8a94]
  const carBodyGeo = new THREE.BoxGeometry(2.6, 1.0, 5.0)
  const carTopGeo = new THREE.BoxGeometry(2.2, 0.8, 2.4)
  const carPaths = toPath(roadCenterline(96), 0.7)
  const carCount = 6

  for (let i = 0; i < carCount; i++) {
    const car = new THREE.Group()
    const body = new THREE.Mesh(
      carBodyGeo,
      new THREE.MeshStandardMaterial({ color: carColors[i % carColors.length], roughness: 0.5, metalness: 0.3 }),
    )
    const top = new THREE.Mesh(
      carTopGeo,
      new THREE.MeshStandardMaterial({ color: 0x2c3338, roughness: 0.4 }),
    )
    top.position.set(0, 0.9, -0.4)
    car.add(body, top)
    group.add(car)

    // 同一环路双向行驶：偶数车顺时针、奇数车反序路径
    const path = i % 2 === 0 ? carPaths : [...carPaths].reverse()
    const mover = new PathMover(car, path, 7 + (i % 3) * 1.5, (i * 137) % 500)
    updaters.push((delta) => mover.update(delta))
  }

  // ── 行人：低面数胶囊体，环湖步道慢速循环 ─────────────
  const personGeo = new THREE.CapsuleGeometry(0.35, 1.1, 3, 8)
  const personColors = [0x3a4a8c, 0x8c3a3a, 0x3a6e3a, 0x8c7a2e]
  const personPath = toPath(lakesideOutline(64), 0.9)
  const personCount = 10

  for (let i = 0; i < personCount; i++) {
    const person = new THREE.Mesh(
      personGeo,
      new THREE.MeshStandardMaterial({ color: personColors[i % personColors.length], roughness: 1 }),
    )
    person.position.y = 0.9
    group.add(person)

    const mover = new PathMover(person, personPath, 1.2 + (i % 4) * 0.25, (i * 53) % 200)
    updaters.push((delta) => mover.update(delta))
  }

  scene.add(group)
  return updaters
}
