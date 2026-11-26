// buildPark：园区组装入口——依次构建地面/楼宇/actor 三层，汇总逐帧更新器（幂等：StrictMode/HMR 重复 init 不重建）
import * as THREE from 'three'
import type { FrameUpdater } from '../SceneEngine'
import { buildGround } from './ground'
import { buildBuildings } from './buildings'
import { buildActors } from './actors'

const PARK_BUILT_FLAG = 'parkBuilt'

export function buildPark(scene: THREE.Scene): FrameUpdater[] {
  if (scene.userData[PARK_BUILT_FLAG]) {
    return [] // 已构建：updaters 由引擎持有，重复 init 不再注册
  }
  scene.userData[PARK_BUILT_FLAG] = true

  const updaters: FrameUpdater[] = []

  // ── 地面层：草坪/道路/湖/喷泉/树木 ──
  updaters.push(...buildGround(scene))

  // ── 楼宇层：B01~B10（数据来自 parkConfig，无硬编码） ──
  buildBuildings(scene)

  // ── actor 层：车辆/行人（运动由 PathMover 驱动） ──
  updaters.push(...buildActors(scene))

  return updaters
}
