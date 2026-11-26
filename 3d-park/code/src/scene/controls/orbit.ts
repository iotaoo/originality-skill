// orbitControls：自由交互封装——OrbitControls 旋转/缩放/平移，阻尼平滑，飞行/巡航时禁用
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

export function createOrbitControls(
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement,
): OrbitControls {
  const controls = new OrbitControls(camera, domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.minDistance = 40
  controls.maxDistance = 320
  controls.maxPolarAngle = Math.PI / 2.15 // 不穿地平线
  controls.target.set(0, 8, 0)
  controls.update()
  return controls
}
