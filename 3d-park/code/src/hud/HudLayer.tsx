// HudLayer：HUD 组合层——订阅场景事件总线（A2）同步 atoms，组合标题栏/卡片/控制栏/信息面板/告警面板
import { useEffect } from 'react'
import { useAtomValue, useSetAtom } from 'jotai'
import { on, off } from '../scene/events/eventBus'
import { currentAlarmAtom, sceneStateAtom, selectedBuildingIdAtom } from '../state/atoms'
import { dismissAlarm } from '../scene/alarm/alarm'
import TitleBar from './TitleBar'
import MetricCards from './MetricCards'
import ControlBar from './ControlBar'
import BuildingInfoPanel from './BuildingInfoPanel'
import AlarmPanel from './AlarmPanel'

export default function HudLayer() {
  const alarm = useAtomValue(currentAlarmAtom)
  const setAlarm = useSetAtom(currentAlarmAtom)
  const setSelectedId = useSetAtom(selectedBuildingIdAtom)
  const setSceneState = useSetAtom(sceneStateAtom)

  useEffect(() => {
    // HUD 组件订阅场景事件（A2），只更新 React 状态，不触发 Three.js 重渲染（分层边界）
    const onBuildingClick = (payload: unknown) => {
      const { buildingId } = payload as { buildingId: string }
      // 状态互斥：聚焦前先退出告警态（收回告警面板与标记，SD-03 交互流程 6）
      if (alarm) {
        dismissAlarm(alarm.instance.id)
        setAlarm(null)
      }
      setSelectedId(buildingId)
      setSceneState('focus')
    }
    const onBlankClick = () => {
      // 点击空白：收回信息面板回总览；告警态保持（由面板"处理完毕"关闭）
      setSelectedId(null)
      setSceneState((prev) => (prev === 'focus' ? 'overview' : prev))
    }
    on('building-click', onBuildingClick)
    on('scene-click-blank', onBlankClick)
    return () => {
      off('building-click', onBuildingClick)
      off('scene-click-blank', onBlankClick)
    }
  }, [alarm, setAlarm, setSelectedId, setSceneState])

  return (
    <>
      <TitleBar />
      <MetricCards />
      <ControlBar />
      <BuildingInfoPanel />
      <AlarmPanel />
    </>
  )
}
