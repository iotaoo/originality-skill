// ControlBar：底部居中胶囊控制栏——"模拟告警"按钮（M6 入口；T8 在此扩展漫游开关，M8）
import { useAtomValue, useSetAtom } from 'jotai'
import { currentAlarmAtom, sceneStateAtom, selectedBuildingIdAtom } from '../state/atoms'
import { triggerMockAlarm, dismissAlarm, getAlarmFloor } from '../scene/alarm/alarm'
import { parkConfig } from '../config/parkConfig'
import type { ActiveAlarm } from '../state/atoms'

export default function ControlBar() {
  const alarm = useAtomValue(currentAlarmAtom)
  const setAlarm = useSetAtom(currentAlarmAtom)
  const setSelectedId = useSetAtom(selectedBuildingIdAtom)
  const setSceneState = useSetAtom(sceneStateAtom)

  const handleTriggerAlarm = () => {
    // 状态互斥（SD-03 交互流程 6）：进入告警前先退出旧状态——收回旧告警与信息面板
    if (alarm) {
      dismissAlarm(alarm.instance.id)
      setAlarm(null)
    }
    setSelectedId(null)
    const instance = triggerMockAlarm()
    const building = parkConfig.buildings.find((b) => b.id === instance.buildingId)!
    const template = parkConfig.alarmTemplates.find((t) => t.type === instance.type)!
    const active: ActiveAlarm = {
      instance,
      template,
      buildingId: building.id,
      buildingName: building.name,
      floor: getAlarmFloor(instance.id),
    }
    setAlarm(active)
    setSceneState('alarm')
  }

  return (
    <div className="hud-glass hud-control-bar hud-fade-in">
      <button
        className={`hud-btn hud-btn-danger ${alarm ? 'active' : ''}`}
        onClick={handleTriggerAlarm}
      >
        {alarm ? '再次模拟告警' : '模拟告警'}
      </button>
    </div>
  )
}
