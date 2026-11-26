// MetricCards：左上竖排指标卡片 ×3——入驻率/能耗/告警数，数据读 mock 配置，告警数随当前告警联动（M5/SD-03 澄清②）
import { useAtomValue } from 'jotai'
import { parkConfig } from '../config/parkConfig'
import { currentAlarmAtom } from '../state/atoms'

export default function MetricCards() {
  const alarm = useAtomValue(currentAlarmAtom)
  const { metrics } = parkConfig
  const alarmCount = metrics.alarmCount + (alarm ? 1 : 0)

  return (
    <div className="hud-metric-stack hud-fade-in">
      <div className="hud-glass hud-metric-card">
        <div className="hud-metric-value">{metrics.occupancyRate}%</div>
        <div className="hud-metric-label">入驻率</div>
      </div>
      <div className="hud-glass hud-metric-card">
        <div className="hud-metric-value">
          {metrics.energy.toLocaleString()}
          <span className="hud-metric-unit">kWh/日</span>
        </div>
        <div className="hud-metric-label">能耗</div>
      </div>
      <div className="hud-glass hud-metric-card hud-metric-alarm">
        <div className="hud-metric-value">{alarmCount}</div>
        <div className="hud-metric-label">告警数</div>
      </div>
    </div>
  )
}
