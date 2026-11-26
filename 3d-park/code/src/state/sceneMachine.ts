// sceneMachine：A5/L4 场景状态互斥决策——transition 纯函数（快照+事件 → 动作集），applyActions 执行器（场景指令+原子写入）
import type { ActiveAlarm, SceneState } from './atoms'
import type SceneEngine from '../scene/SceneEngine'
import { dismissAlarm, getAlarmFloor, triggerMockAlarm } from '../scene/alarm/alarm'
import { parkConfig } from '../config/parkConfig'

/** 场景快照：决策所需的最小状态集 */
export interface SceneSnapshot {
  sceneState: SceneState
  touring: boolean
  hasAlarm: boolean
}

export type SceneEvent = 'building-click' | 'scene-click-blank' | 'alarm-trigger' | 'cruise-toggle'

/** 动作集：全部可选，按序执行 */
export interface MachineActions {
  stopCruise?: boolean // 退出巡航（相机补间回总览）
  startCruise?: boolean // 进入巡航
  dismissAlarm?: boolean // 关闭告警（标记消退+原子清空）
  clearSelection?: boolean // 收回聚焦面板
  selectBuildingId?: string // 聚焦指定楼宇（含相机飞行）
  triggerAlarm?: boolean // 触发一次模拟告警
  flyOverview?: boolean // 相机回总览
  nextTouring?: boolean
  nextSceneState?: SceneState
}

/** 纯函数：按 SD-03 交互流程 6 计算"进入新状态前先退出旧状态"的动作集 */
export function transition(
  snap: SceneSnapshot,
  event: SceneEvent,
  payload?: { buildingId?: string },
): MachineActions {
  switch (event) {
    case 'building-click': {
      const actions: MachineActions = {
        selectBuildingId: payload?.buildingId,
        nextSceneState: 'focus',
        nextTouring: false,
      }
      if (snap.touring) actions.stopCruise = true // 巡航中点楼：先退出巡航
      if (snap.hasAlarm) actions.dismissAlarm = true // 告警态点楼：先收回告警
      return actions
    }
    case 'scene-click-blank': {
      if (snap.touring) {
        return {
          stopCruise: true,
          flyOverview: true,
          nextTouring: false,
          nextSceneState: snap.hasAlarm ? 'alarm' : 'overview',
        }
      }
      if (snap.sceneState === 'focus') {
        return { clearSelection: true, flyOverview: true, nextSceneState: 'overview' }
      }
      return {} // 告警态点空白：保持（由面板"处理完毕"关闭）
    }
    case 'alarm-trigger': {
      const actions: MachineActions = {
        triggerAlarm: true,
        nextSceneState: 'alarm',
        nextTouring: false,
      }
      if (snap.touring) actions.stopCruise = true // 巡航中触发告警：先退出巡航
      if (snap.hasAlarm) actions.dismissAlarm = true // 已有告警：先收回旧的
      if (snap.sceneState === 'focus') actions.clearSelection = true // 聚焦态触发告警：先收回信息面板
      return actions
    }
    case 'cruise-toggle': {
      if (snap.touring) {
        // 退出巡航：回到进入前的状态（告警保留则回告警态，否则回总览）
        return {
          stopCruise: true,
          flyOverview: true,
          nextTouring: false,
          nextSceneState: snap.hasAlarm ? 'alarm' : 'overview',
        }
      }
      // 进入巡航（叠加镜头模式）：仅收回聚焦面板，告警保持
      const actions: MachineActions = { startCruise: true, nextTouring: true }
      if (snap.sceneState === 'focus') {
        actions.clearSelection = true
        actions.nextSceneState = snap.hasAlarm ? 'alarm' : 'overview'
      }
      return actions
    }
  }
}

/** 构造带展示元数据的当前告警（triggerMockAlarm + 楼宇/模板/楼层装配） */
export function buildAlarmPayload(): ActiveAlarm {
  const instance = triggerMockAlarm()
  const building = parkConfig.buildings.find((b) => b.id === instance.buildingId)!
  const template = parkConfig.alarmTemplates.find((t) => t.type === instance.type)!
  return {
    instance,
    template,
    buildingId: building.id,
    buildingName: building.name,
    floor: getAlarmFloor(instance.id),
  }
}

/** 执行器依赖：引擎指令 + 原子写入 + 当前告警标识 */
export interface MachineIO {
  engine: SceneEngine
  currentAlarmId: string | null
  setSelectedId: (v: string | null) => void
  setSceneState: (v: SceneState) => void
  setTouring: (v: boolean) => void
  setAlarm: (a: ActiveAlarm | null) => void
}

/** 按序执行动作集（场景指令在前，原子写入在后） */
export function applyActions(actions: MachineActions, io: MachineIO): void {
  if (actions.stopCruise) io.engine.stopCruise()
  if (actions.startCruise) io.engine.startCruise()
  if (actions.dismissAlarm && io.currentAlarmId) {
    dismissAlarm(io.currentAlarmId)
    io.setAlarm(null)
  }
  if (actions.clearSelection) io.setSelectedId(null)
  if (actions.selectBuildingId) {
    io.setSelectedId(actions.selectBuildingId)
    io.engine.flyToBuilding(actions.selectBuildingId)
  }
  if (actions.triggerAlarm) io.setAlarm(buildAlarmPayload())
  if (actions.flyOverview) io.engine.flyToOverview()
  if (actions.nextTouring !== undefined) io.setTouring(actions.nextTouring)
  if (actions.nextSceneState) io.setSceneState(actions.nextSceneState)
}
