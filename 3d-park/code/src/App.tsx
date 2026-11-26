// App：应用根组件，挂载全屏 3D 画布容器、组装园区并接管场景引擎生命周期
import { useEffect, useRef } from 'react'
import SceneEngine from './scene/SceneEngine'
import { buildPark } from './scene/builders'

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const engine = SceneEngine.getInstance()
    if (containerRef.current) {
      engine.init(containerRef.current)
      // 首次构建返回逐帧更新器；StrictMode 重复 init 时场景已构建（幂等），保留引擎已有更新器
      const updaters = buildPark(engine.getScene())
      if (updaters.length) {
        engine.setUpdaters(updaters)
      }
      // 交互层：楼宇点击拾取依赖 buildings 组（T4）
      const buildingsGroup = engine.getScene().getObjectByName('buildings')
      if (buildingsGroup) {
        engine.setupInteraction(containerRef.current, buildingsGroup)
      }
    }
    return () => {
      engine.dispose()
    }
  }, [])

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
}
