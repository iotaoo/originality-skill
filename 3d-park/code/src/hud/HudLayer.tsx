// HudLayer：HUD 组合层——订阅场景事件总线（A2），统一经 sceneMachine 决策互斥后执行，组合标题栏/卡片/控制栏/面板
import { useEffect } from 'react'
import { useAtomValue, useSetAtom } from 'jotai'
import { on, off } from '../scene/events/eventBus'
import {
  currentAlarmAtom,
  sceneStateAtom,
  selectedBuildingIdAtom,
  touringAtom,
} from '../state/atoms'
import { applyActions, transition, type MachineIO } from '../state/sceneMachine'
import SceneEngine from '../scene/SceneEngine'
import TitleBar from './TitleBar'
import MetricCards from './MetricCards'
import ControlBar from './ControlBar'
import BuildingInfoPanel from './BuildingInfoPanel'
import AlarmPanel from './AlarmPanel'

export default function HudLayer() {
  const alarm = useAtomValue(currentAlarmAtom)
  const sceneState = useAtomValue(sceneStateAtom)
  const touring = useAtomValue(touringAtom)
  const setAlarm = useSetAtom(currentAlarmAtom)
  const setSelectedId = useSetAtom(selectedBuildingIdAtom)
  const setSceneState = useSetAtom(sceneStateAtom)
  const setTouring = useSetAtom(touringAtom)

  useEffect(() => {
    // HUD 订阅场景事件（A2）：快照 → sceneMachine 决策 → 执行（只写 React 原子，不触发场景重绘）
    const io: Omit<MachineIO, 'currentAlarmId'> = {
      engine: SceneEngine.getInstance(),
      setSelectedId,
      setSceneState,
      setTouring,
      setAlarm,
    }
    const snapshot = () => ({ sceneState, touring, hasAlarm: Boolean(alarm) })

    const onBuildingClick = (payload: unknown) => {
      const { buildingId } = payload as { buildingId: string }
      applyActions(transition(snapshot(), 'building-click', { buildingId }), {
        ...io,
        currentAlarmId: alarm?.instance.id ?? null,
      })
    }
    const onBlankClick = () => {
      applyActions(transition(snapshot(), 'scene-click-blank'), {
        ...io,
        currentAlarmId: alarm?.instance.id ?? null,
      })
    }
    on('building-click', onBuildingClick)
    on('scene-click-blank', onBlankClick)
    return () => {
      off('building-click', onBuildingClick)
      off('scene-click-blank', onBlankClick)
    }
  }, [alarm, sceneState, touring, setAlarm, setSelectedId, setSceneState, setTouring])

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
