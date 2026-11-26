// atoms：A5 全局状态源（jotai）——场景状态/巡航/选中楼宇/当前告警，HUD 组件按需订阅（T9 在此之上做完整互斥）
import { atom } from 'jotai'
import type { AlarmInstance, AlarmTemplate } from '../config/parkConfig'

/** 场景状态：总览 / 楼宇聚焦 / 告警演示（巡航是叠加的镜头模式，用 touring 表达） */
export type SceneState = 'overview' | 'focus' | 'alarm'

/** 当前告警（HUD 展示所需的结构化数据） */
export interface ActiveAlarm {
  instance: AlarmInstance
  template: AlarmTemplate
  buildingId: string
  buildingName: string
  floor: number
}

export const sceneStateAtom = atom<SceneState>('overview')
export const touringAtom = atom(false)
export const selectedBuildingIdAtom = atom<string | null>(null)
export const currentAlarmAtom = atom<ActiveAlarm | null>(null)
