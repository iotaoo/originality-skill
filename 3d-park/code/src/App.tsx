// App：应用根组件，挂载全屏 3D 画布容器并接管场景引擎生命周期
import { useEffect, useRef } from 'react'
import SceneEngine from './scene/SceneEngine'

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const engine = SceneEngine.getInstance()
    if (containerRef.current) {
      engine.init(containerRef.current)
    }
    return () => {
      engine.dispose()
    }
  }, [])

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
}
