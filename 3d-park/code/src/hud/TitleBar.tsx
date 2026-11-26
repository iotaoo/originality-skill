// TitleBar：顶部居中标题栏——园区名 + 实时日期时间（浅色玻璃条，SD-03 组件清单）
import { useEffect, useState } from 'react'
import { parkConfig } from '../config/parkConfig'

function formatNow(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export default function TitleBar() {
  const [now, setNow] = useState(formatNow)

  useEffect(() => {
    const timer = setInterval(() => setNow(formatNow()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="hud-glass hud-title-bar hud-fade-in">
      <span className="hud-title-name">{parkConfig.name}</span>
      <span className="hud-title-time">{now}</span>
    </div>
  )
}
