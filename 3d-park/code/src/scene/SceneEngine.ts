// SceneEngine：Three.js 场景引擎单例，负责渲染器/场景/相机/光照/渲染循环与 resize，不依赖 React 生命周期
import * as THREE from 'three'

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
      container.appendChild(this.renderer.domElement)
      this.container = container
      this.startLoop()
      return
    }

    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    // 性能措施：像素比封顶 1.5（中端设备 ≥30fps）
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    this.renderer.setSize(container.clientWidth, container.clientHeight)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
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
    this.camera.position.set(100, 78, 178)
    this.camera.lookAt(0, 8, 0)

    this.setupLights()

    window.addEventListener('resize', this.resizeHandler)
    this.startLoop()
  }

  /** 清晨光照：暖色平行光（投影）+ 环境光补底 */
  private setupLights(): void {
    const sun = new THREE.DirectionalLight(SUN_COLOR, 2.2)
    sun.position.set(120, 160, 80)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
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

  /** 停止渲染循环并摘除画布（App 卸载时调用）。
   *  引擎单例生命周期跨 React 组件挂载：仅停止循环，不销毁 renderer GL 资源，
   *  以支持 StrictMode 双调用 effect / HMR 二次 init 时安全复用。 */
  dispose(): void {
    cancelAnimationFrame(this.animationId)
    this.animationId = 0
    window.removeEventListener('resize', this.resizeHandler)
    if (this.renderer?.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement)
    }
    this.container = null
  }
}

export default SceneEngine
