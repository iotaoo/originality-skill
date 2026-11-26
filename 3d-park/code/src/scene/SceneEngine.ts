// SceneEngine：Three.js 场景引擎单例，负责渲染器/场景/相机/光照/渲染循环与 resize，不依赖 React 生命周期
import * as THREE from 'three'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { createOrbitControls } from './controls/orbit'
import { CameraFlyController } from './controls/cameraFly'
import { setupPicking } from './controls/picking'
import { CruiseController } from './cruise/cruise'

/** 清晨光照基调：暖色平行光 + 冷调环境光（SD-05 M1） */
const SUN_COLOR = 0xffe8c0
const AMBIENT_COLOR = 0xbfd6e8
const SKY_COLOR = 0xbcd8ec

/** 逐帧更新器：建模/运动模块注册的每帧回调（delta 秒） */
export type FrameUpdater = (delta: number) => void

class SceneEngine {
  private static instance: SceneEngine | null = null

  private renderer!: THREE.WebGLRenderer
  private scene!: THREE.Scene
  private camera!: THREE.PerspectiveCamera
  private clock = new THREE.Clock()
  private animationId = 0
  private container: HTMLElement | null = null
  private frameUpdaters: FrameUpdater[] = []
  private controls: OrbitControls | null = null
  private fly: CameraFlyController | null = null
  private teardownPicking: (() => void) | null = null
  private cruise: CruiseController | null = null
  private resizeHandler = () => this.onResize()

  private constructor() {}

  static getInstance(): SceneEngine {
    if (!SceneEngine.instance) {
      SceneEngine.instance = new SceneEngine()
    }
    return SceneEngine.instance
  }

  /** 初始化渲染器、场景、相机与光照，并启动渲染循环 */
  init(container: HTMLElement): void {
    if (this.renderer) {
      // 已初始化：避免重复挂载（React StrictMode 双调用 effect 防御）
      // dispose 会摘除 resize 监听，二次 init 需重新挂载并按当前容器尺寸刷新画布
      container.appendChild(this.renderer.domElement)
      this.container = container
      window.addEventListener('resize', this.resizeHandler)
      this.onResize()
      this.startLoop()
      return
    }

    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    // 演示大屏优先清晰度：像素比封顶 2（Retina 下贴图与窗格不再糊）
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setSize(container.clientWidth, container.clientHeight)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.15
    container.appendChild(this.renderer.domElement)
    this.container = container

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(SKY_COLOR)
    this.scene.fog = new THREE.Fog(SKY_COLOR, 260, 620)

    // 相机：总览态初始位，高空俯瞰园区中心（SD-03 P1 总览视角基准）
    // 相机：鸟瞰偏低角度（对标 ref-park-aerial.png 构图，天空占上缘）
    this.camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000,
    )
    // 略拉远，保证 80m 主塔与外环在 16:9 大屏内完整入镜
    this.camera.position.set(118, 96, 205)
    this.camera.lookAt(0, 10, 0)

    this.setupLights()

    window.addEventListener('resize', this.resizeHandler)
    this.startLoop()
  }

  /** 清晨光照：暖色平行光（投影）+ 环境光补底 */
  private setupLights(): void {
    const sun = new THREE.DirectionalLight(SUN_COLOR, 2.2)
    sun.position.set(120, 160, 80)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.left = -160
    sun.shadow.camera.right = 160
    sun.shadow.camera.top = 160
    sun.shadow.camera.bottom = -160
    sun.shadow.camera.far = 500
    this.scene.add(sun)

    const ambient = new THREE.AmbientLight(AMBIENT_COLOR, 0.9)
    this.scene.add(ambient)
  }

  /** RAF 渲染循环（独立于 React 渲染，React 更新不触发场景重绘） */
  private startLoop(): void {
    if (this.animationId) return
    const tick = () => {
      this.animationId = requestAnimationFrame(tick)
      const delta = this.clock.getDelta()
      for (const updater of this.frameUpdaters) {
        updater(delta)
      }
      // 交互层逐帧推进：巡航优先 → 飞行补间 → OrbitControls 阻尼
      if (this.cruise?.isTouring) {
        this.cruise.update(delta)
      } else if (this.fly?.isFlying) {
        this.fly.update(delta)
      } else {
        this.controls?.update()
      }
      this.renderer.render(this.scene, this.camera)
    }
    this.animationId = requestAnimationFrame(tick)
  }

  private onResize(): void {
    if (!this.container) return
    const { clientWidth, clientHeight } = this.container
    this.camera.aspect = clientWidth / clientHeight
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(clientWidth, clientHeight)
  }

  getScene(): THREE.Scene {
    return this.scene
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera
  }

  getRenderer(): THREE.WebGLRenderer {
    return this.renderer
  }

  /** 整体替换逐帧更新器（每次 buildPark 后调用，避免 StrictMode/HMR 重复累积） */
  setUpdaters(updaters: FrameUpdater[]): void {
    this.frameUpdaters = updaters
  }

  /** 追加单个逐帧更新器（告警标记等运行期动画） */
  appendUpdater(updater: FrameUpdater): void {
    this.frameUpdaters.push(updater)
  }

  /** 挂载交互层：自由交互控件 + 相机飞行 + 楼宇点击拾取 + 巡航控制器（buildPark 之后调用，需楼宇组）。
   *  事件编排（A2→状态决策→A3）自 T9 起由 src/state/sceneMachine.ts 统一负责，引擎只暴露指令。 */
  setupInteraction(_container: HTMLElement, buildingsGroup: THREE.Object3D): void {
    if (!this.controls) {
      this.controls = createOrbitControls(this.camera, this.renderer.domElement)
      this.fly = new CameraFlyController(this.camera, this.controls)
      this.cruise = new CruiseController(this.camera, this.controls, this.fly)
    }
    if (!this.teardownPicking) {
      this.teardownPicking = setupPicking(this.renderer.domElement, this.camera, buildingsGroup)
    }
  }

  /** 相机飞行至楼宇（A3 指令接口） */
  flyToBuilding(buildingId: string): boolean {
    return this.fly?.flyToBuilding(buildingId) ?? false
  }

  /** 相机回总览（A3） */
  flyToOverview(): void {
    this.fly?.flyToOverview()
  }

  /** 进入漫游巡航（A3/F5） */
  startCruise(): void {
    this.cruise?.start()
  }

  /** 退出漫游巡航（相机补间回总览） */
  stopCruise(): void {
    this.cruise?.stop()
  }

  get isTouring(): boolean {
    return this.cruise?.isTouring ?? false
  }

  /** 停止渲染循环并摘除画布（App 卸载时调用）。
   *  引擎单例生命周期跨 React 组件挂载：仅停止循环，不销毁 renderer GL 资源，
   *  以支持 StrictMode 双调用 effect / HMR 二次 init 时安全复用。 */
  dispose(): void {
    cancelAnimationFrame(this.animationId)
    this.animationId = 0
    window.removeEventListener('resize', this.resizeHandler)
    this.teardownPicking?.()
    this.teardownPicking = null
    this.controls?.dispose()
    this.controls = null
    this.fly = null
    this.cruise = null
    if (this.renderer?.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement)
    }
    this.container = null
  }
}

export default SceneEngine
