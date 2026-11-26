// parkConfig：园区 mock 配置单一数据源（M9/A1），承载全部虚构数据与类型定义，供 M2/M4/M5/M6/M7 消费
// 坐标约定：原点=中央景观湖中心，+X 东、-X 西、-Z 北、+Z 南；楼层高按 3.6m 估算
// style 映射：'glass'=玻璃幕墙，'stone'=浅灰石材（T3 建模按此取材质）

/** 三维点（纯数据，配置层不依赖 Three.js） */
export interface Vector3Point {
  x: number
  y: number
  z: number
}

/** 楼宇材质风格 */
export type BuildingStyle = 'glass' | 'stone'

/** 楼宇（数据模型见 SD-05） */
export interface Building {
  id: string
  name: string
  position: Vector3Point
  size: { w: number; d: number; h: number }
  style: BuildingStyle
  floors: number
  area: number
  companies: string[]
  energy: number
}

/** 园区级指标（M5 指标卡片） */
export interface Metrics {
  occupancyRate: number
  energy: number
  alarmCount: number
}

/** 告警类型与文案模板 */
export interface AlarmTemplate {
  type: 'fire' | 'device' | 'security' | 'energy'
  label: string
  description: string
}

/** 告警实例（M6 触发后生成） */
export interface AlarmInstance {
  id: string
  buildingId: string
  type: AlarmTemplate['type']
  time: string
  status: 'active' | 'dismissed'
}

/** 园区配置总入口 */
export interface ParkConfig {
  name: string
  buildings: Building[]
  metrics: Metrics
  cruisePath: Vector3Point[]
  alarmTemplates: AlarmTemplate[]
}

const MAIN_BUILDING_HEIGHT = 80 // B01 主楼 22F ≈ 80m
const CRUISE_HEIGHT = Math.round(MAIN_BUILDING_HEIGHT * 1.5) // 巡航高度 ≈ 主楼 1.5 倍
const CRUISE_RADIUS = 95 // 环绕园区外圈半径（大于最远楼宇 ~72m）

/** 巡航路径：8 个路径点绕外圈一圈，高度约为主楼 1.5 倍（SD-05 布局总纲 + SD-03 澄清④） */
const cruisePath: Vector3Point[] = Array.from({ length: 8 }, (_, i) => {
  const angle = (i / 8) * Math.PI * 2
  const r = CRUISE_RADIUS
  return {
    x: Math.round(r * Math.sin(angle)),
    y: CRUISE_HEIGHT,
    z: Math.round(r * Math.cos(angle)),
  }
})

const alarmTemplates: AlarmTemplate[] = [
  { type: 'fire', label: '消防告警', description: '{floor} 层烟感探测器触发，请立即疏散该楼层人员' },
  { type: 'device', label: '设备告警', description: '{floor} 层空调机组运行异常，需运维人员现场检查' },
  { type: 'security', label: '安防告警', description: '{floor} 层门禁异常开启，安防摄像头已联动抓拍' },
  { type: 'energy', label: '能耗告警', description: '{floor} 层用电功率超出阈值 120%，存在用电安全隐患' },
]

export const parkConfig: ParkConfig = {
  name: '星澜科技园 · 3D 智慧园区',

  // B01~B10 楼宇（SD-05 园区布局表）
  buildings: [
    {
      id: 'B01',
      name: '星辰中心（主楼）',
      position: { x: 0, y: 0, z: -60 },
      size: { w: 20, d: 20, h: MAIN_BUILDING_HEIGHT },
      style: 'glass',
      floors: 22,
      area: 52000,
      companies: ['星澜科技总部', '澜舟 AI 实验室', '云图数据'],
      energy: 8600,
    },
    {
      id: 'B02',
      name: '云枢研发楼',
      position: { x: 36, y: 0, z: -55 },
      size: { w: 16, d: 14, h: 43 },
      style: 'glass',
      floors: 12,
      area: 21000,
      companies: ['云枢软件', '极目视觉'],
      energy: 4200,
    },
    {
      id: 'B03',
      name: '数智创新楼',
      position: { x: -36, y: 0, z: -55 },
      size: { w: 16, d: 14, h: 36 },
      style: 'glass',
      floors: 10,
      area: 17500,
      companies: ['数智引擎', '微光芯片', '青梧设计'],
      energy: 3800,
    },
    {
      id: 'B04',
      name: '环湖办公楼 A',
      position: { x: 30, y: 0, z: -28 },
      size: { w: 18, d: 12, h: 22 },
      style: 'stone',
      floors: 6,
      area: 9800,
      companies: ['环湖金服', '禾光生物'],
      energy: 2100,
    },
    {
      id: 'B05',
      name: '环湖办公楼 B',
      position: { x: -30, y: 0, z: -28 },
      size: { w: 18, d: 12, h: 22 },
      style: 'stone',
      floors: 6,
      area: 9800,
      companies: ['澄海咨询', '跃迁智造'],
      energy: 2050,
    },
    {
      id: 'B06',
      name: '数据中心',
      position: { x: 46, y: 0, z: 46 },
      size: { w: 24, d: 16, h: 15 },
      style: 'stone',
      floors: 4,
      area: 12000,
      companies: ['磐石算力', '恒辰存储'],
      energy: 6400,
    },
    {
      id: 'B07',
      name: '国际会议中心',
      position: { x: -32, y: 0, z: 22 },
      size: { w: 30, d: 18, h: 11 },
      style: 'glass',
      floors: 3,
      area: 8600,
      companies: ['会展运营中心', '礼宾服务部'],
      energy: 1500,
    },
    {
      id: 'B08',
      name: '人才公寓',
      position: { x: -42, y: 0, z: -78 },
      size: { w: 15, d: 12, h: 40 },
      style: 'stone',
      floors: 11,
      area: 15000,
      companies: ['悦居公寓管理', '园区物业'],
      energy: 3300,
    },
    {
      id: 'B09',
      name: '智造实验楼',
      position: { x: 56, y: 0, z: 6 },
      size: { w: 20, d: 14, h: 18 },
      style: 'stone',
      floors: 5,
      area: 10500,
      companies: ['智造中试基地', '精工机器人'],
      energy: 2900,
    },
    {
      id: 'B10',
      name: '生活配套楼（商业/餐饮）',
      position: { x: 10, y: 0, z: 74 },
      size: { w: 26, d: 14, h: 8 },
      style: 'stone',
      floors: 2,
      area: 5600,
      companies: ['邻里食集', '便利优选', '运动驿站'],
      energy: 1200,
    },
  ],

  // 园区级指标（M5）
  metrics: {
    occupancyRate: 87.5,
    energy: 36050,
    alarmCount: 0,
  },

  cruisePath,

  alarmTemplates,
}

/** loadParkConfig（A1）：启动时一次性加载 mock 配置，模拟加载延迟 */
export function loadParkConfig(): Promise<ParkConfig> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(parkConfig), 50)
  })
}
