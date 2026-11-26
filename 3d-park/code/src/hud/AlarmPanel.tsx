// AlarmPanel：告警演示态详情面板——右侧滑出：类型/位置/时间/状态标签/处理按钮（演示样式，M8，SD-03 P3）
import { useAtomValue, useSetAtom } from 'jotai'
import { currentAlarmAtom, sceneStateAtom } from '../state/atoms'
import { dismissAlarm } from '../scene/alarm/alarm'

const TYPE_LABEL: Record<string, string> = {
  fire: '消防告警',
  device: '设备告警',
  security: '安防告警',
  energy: '能耗告警',
}

export default function AlarmPanel() {
  const alarm = useAtomValue(currentAlarmAtom)
  const setAlarm = useSetAtom(currentAlarmAtom)
  const setSceneState = useSetAtom(sceneStateAtom)
  const open = Boolean(alarm)

  const handleResolve = () => {
    if (!alarm) return
    // 处理完毕：告警标记消退还原 + 清空当前告警（面板收起、卡片归零）+ 回到总览态（SD-03 交互流程 5）
    dismissAlarm(alarm.instance.id)
    setAlarm(null)
    setSceneState('overview')
  }

  return (
    <div className={`hud-glass hud-side-panel hud-alarm-panel ${open ? 'open' : ''}`}>
      {alarm && (
        <>
          <button
            className="hud-close-btn"
            onClick={handleResolve}
            aria-label="关闭告警面板"
          >
            ×
          </button>
          <h2 className="hud-panel-title hud-alarm-title">{TYPE_LABEL[alarm.instance.type]}</h2>
          <div className="hud-panel-row">
            <span className="hud-panel-key">位置</span>
            <span className="hud-panel-val">
              {alarm.buildingName} · {alarm.floor} 层
            </span>
          </div>
          <div className="hud-panel-row">
            <span className="hud-panel-key">时间</span>
            <span className="hud-panel-val">{alarm.instance.time}</span>
          </div>
          <div className="hud-panel-row">
            <span className="hud-panel-key">状态</span>
            <span className="hud-alarm-tag">处理中</span>
          </div>
          <div className="hud-panel-section">告警描述</div>
          <p className="hud-alarm-desc">
            {alarm.template.description.replace('{floor}', String(alarm.floor))}
          </p>
          <button className="hud-btn hud-btn-danger" onClick={handleResolve}>
            处理完毕（演示）
          </button>
        </>
      )}
    </div>
  )
}
