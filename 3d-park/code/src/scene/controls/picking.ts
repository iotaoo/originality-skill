// picking：Raycaster 点击拾取——区分拖拽与点击（位移阈值），命中楼宇发 building-click，空白发 scene-click-blank（A2）
import * as THREE from 'three'
import { emit } from '../events/eventBus'

const CLICK_MAX_DRAG = 5 // 像素：down/up 位移小于该值判定为点击

export function setupPicking(
  domElement: HTMLElement,
  camera: THREE.PerspectiveCamera,
  buildingsGroup: THREE.Object3D,
): () => void {
  const raycaster = new THREE.Raycaster()
  const pointerDown = new THREE.Vector2()
  let downValid = false

  const toNdc = (event: PointerEvent): THREE.Vector2 => {
    const rect = domElement.getBoundingClientRect()
    return new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    )
  }

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return // 只处理左键
    pointerDown.copy(toNdc(event))
    downValid = true
  }

  const onPointerUp = (event: PointerEvent) => {
    if (!downValid || event.button !== 0) return
    downValid = false

    const up = toNdc(event)
    if (up.distanceTo(pointerDown) * domElement.clientWidth > CLICK_MAX_DRAG) {
      return // 拖拽交互，不触发点击
    }

    raycaster.setFromCamera(up, camera)
    // 楼体现为「每栋一个 Group + 多体块/屋檐 mesh」，需递归命中并向上回溯 buildingId
    const hits = raycaster.intersectObjects(buildingsGroup.children, true)
    for (const hit of hits) {
      let obj: THREE.Object3D | null = hit.object
      while (obj) {
        const buildingId = obj.userData.buildingId as string | undefined
        if (buildingId) {
          emit('building-click', { buildingId })
          return
        }
        obj = obj.parent
      }
    }
    emit('scene-click-blank')
  }

  domElement.addEventListener('pointerdown', onPointerDown)
  domElement.addEventListener('pointerup', onPointerUp)

  // 返回卸载函数（引擎单例跨挂载，HMR 时清理旧监听）
  return () => {
    domElement.removeEventListener('pointerdown', onPointerDown)
    domElement.removeEventListener('pointerup', onPointerUp)
  }
}
