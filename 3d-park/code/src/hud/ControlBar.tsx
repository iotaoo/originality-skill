// ControlBar：底部居中胶囊控制栏——"漫游"开关（M7/F5）+ "模拟告警"按钮（M6 入口），统一经 sceneMachine 决策互斥
import { useAtomValue, useSetAtom } from 'jotai'
import {
  currentAlarmAtom,
  sceneStateAtom,
  selectedBuildingIdAtom,
  touringAtom,
} from '../state/atoms'
import { applyActions, transition, type MachineIO } from '../state/sceneMachine'
import SceneEngine from '../scene/SceneEngine'

export default function ControlBar() {
  const alarm = useAtomValue(currentAlarmAtom)
  const sceneState = useAtomValue(sceneStateAtom)
  const touring = useAtomValue(touringAtom)
  const setAlarm = useSetAtom(currentAlarmAtom)
  const setSelectedId = useSetAtom(selectedBuildingIdAtom)
  const setSceneState = useSetAtom(sceneStateAtom)
  const setTouring = useSetAtom(touringAtom)

  const dispatch = (event: Parameters<typeof transition>[1]) => {
    const io: MachineIO = {
      engine: SceneEngine.getInstance(),
      currentAlarmId: alarm?.instance.id ?? null,
      setSelectedId,
      setSceneState,
      setTouring,
      setAlarm,
    }
    applyActions(transition({ sceneState, touring, hasAlarm: Boolean(alarm) }, event), io)
  }

  return (
    <div className="hud-glass hud-control-bar hud-fade-in">
      <button
        className={`hud-btn ${touring ? 'active' : ''}`}
        onClick={() => dispatch('cruise-toggle')}
      >
        {touring ? '退出漫游' : '漫游'}
      </button>
      <button
        className={`hud-btn hud-btn-danger ${alarm ? 'active' : ''}`}
        onClick={() => dispatch('alarm-trigger')}
      >
        {alarm ? '再次模拟告警' : '模拟告警'}
      </button>
    </div>
  )
}
