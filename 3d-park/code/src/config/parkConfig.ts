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

/**
 * 楼体块：一栋楼由若干错落体块拼成（L 形 / 裙楼+塔楼 / 台阶形），不再是对称方盒。
 * dx/dz 为相对楼宇中心的平面偏移，w/d/h 为体块尺寸，y 为底部离地高度，rot 为绕 Y 轴弧度。
 */
export interface BuildingBlock {
  dx: number
  dz: number
  w: number
  d: number
  h: number
  y?: number
  rot?: number
}

/** 楼宇（数据模型见 SD-05） */
export interface Building {
  id: string
  name: string
  position: Vector3Point
  size: { w: number; d: number; h: number } // 包围盒尺寸（相机飞行/HUD 使用）
  style: BuildingStyle
  floors: number
  area: number
  companies: string[]
  energy: number
  /** 不配置时按 size 生成单个方盒（兼容旧数据） */
  blocks?: BuildingBlock[]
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
  // 布局刻意非对称：坐标与体块错动均打破镜像/同心圆感，形成自然生长的不规则园区
  buildings: [
    {
      id: 'B01',
      name: '星辰中心（主楼）',
      position: { x: 2, y: 0, z: -62 },
      size: { w: 28, d: 24, h: MAIN_BUILDING_HEIGHT },
      style: 'glass',
      floors: 22,
      area: 52000,
      companies: ['星澜科技总部', '澜舟 AI 实验室', '云图数据'],
      energy: 8600,
      blocks: [
        { dx: 0, dz: 5, w: 28, d: 16, h: 12, rot: 0.05 }, // 裙楼
        { dx: 0, dz: -2, w: 18, d: 18, h: 80, rot: 0.05 }, // 主塔
        { dx: 0, dz: -2, w: 11, d: 11, h: 3.5, y: 80, rot: 0.05 }, // 屋顶机房
      ],
    },
    {
      id: 'B02',
      name: '云枢研发楼',
      position: { x: 38, y: 0, z: -58 },
      size: { w: 16, d: 14, h: 43 },
      style: 'glass',
      floors: 12,
      area: 21000,
      companies: ['云枢软件', '极目视觉'],
      energy: 4200,
      blocks: [
        { dx: 0, dz: -3.5, w: 16, d: 7, h: 43, rot: 0.06 },
        { dx: -4, dz: 3.5, w: 8, d: 7, h: 26, rot: 0.06 },
      ],
    },
    {
      id: 'B03',
      name: '数智创新楼',
      position: { x: -33, y: 0, z: -52 },
      size: { w: 16, d: 14, h: 36 },
      style: 'glass',
      floors: 10,
      area: 17500,
      companies: ['数智引擎', '微光芯片', '青梧设计'],
      energy: 3800,
      blocks: [
        { dx: 0, dz: -3.5, w: 16, d: 7, h: 36, rot: -0.07 },
        { dx: 4, dz: 3.5, w: 8, d: 7, h: 22, rot: -0.07 },
      ],
    },
    {
      id: 'B04',
      name: '环湖办公楼 A',
      position: { x: 32, y: 0, z: -26 },
      size: { w: 18, d: 12, h: 22 },
      style: 'stone',
      floors: 6,
      area: 9800,
      companies: ['环湖金服', '禾光生物'],
      energy: 2100,
      blocks: [
        { dx: 0, dz: 2, w: 18, d: 12, h: 12, rot: -0.09 },
        { dx: -3, dz: -2, w: 12, d: 8, h: 22, rot: -0.09 },
      ],
    },
    {
      id: 'B05',
      name: '环湖办公楼 B',
      position: { x: -28, y: 0, z: -31 },
      size: { w: 18, d: 12, h: 22 },
      style: 'stone',
      floors: 6,
      area: 9800,
      companies: ['澄海咨询', '跃迁智造'],
      energy: 2050,
      blocks: [
        { dx: 0, dz: 2, w: 18, d: 12, h: 12, rot: 0.08 },
        { dx: 3, dz: -2, w: 12, d: 8, h: 22, rot: 0.08 },
      ],
    },
    {
      id: 'B06',
      name: '数据中心',
      position: { x: 48, y: 0, z: 44 },
      size: { w: 24, d: 16, h: 15 },
      style: 'stone',
      floors: 4,
      area: 12000,
      companies: ['磐石算力', '恒辰存储'],
      energy: 6400,
      blocks: [
        { dx: 0, dz: 0, w: 24, d: 16, h: 9, rot: 0.11 },
        { dx: 5, dz: -3, w: 14, d: 10, h: 15, rot: 0.11 },
        { dx: -8, dz: 3, w: 7, d: 6, h: 6, rot: 0.11 },
      ],
    },
    {
      id: 'B07',
      name: '国际会议中心',
      position: { x: -34, y: 0, z: 20 },
      size: { w: 30, d: 18, h: 11 },
      style: 'glass',
      floors: 3,
      area: 8600,
      companies: ['会展运营中心', '礼宾服务部'],
      energy: 1500,
      blocks: [
        { dx: 0, dz: 0, w: 30, d: 18, h: 9, rot: -0.13 },
        { dx: 6, dz: -8, w: 12, d: 8, h: 11, rot: -0.13 },
        { dx: -9, dz: 10, w: 13, d: 6, h: 6, rot: -0.13 }, // 前厅
      ],
    },
    {
      id: 'B08',
      name: '人才公寓',
      position: { x: -40, y: 0, z: -70 },
      size: { w: 15, d: 12, h: 40 },
      style: 'stone',
      floors: 11,
      area: 15000,
      companies: ['悦居公寓管理', '园区物业'],
      energy: 3300,
      blocks: [
        { dx: 0, dz: 0, w: 15, d: 12, h: 40, rot: 0.1 },
        { dx: -9, dz: 5, w: 9, d: 7, h: 9, rot: 0.1 },
      ],
    },
    {
      id: 'B09',
      name: '智造实验楼',
      position: { x: 56, y: 0, z: 4 },
      size: { w: 20, d: 14, h: 18 },
      style: 'stone',
      floors: 5,
      area: 10500,
      companies: ['智造中试基地', '精工机器人'],
      energy: 2900,
      blocks: [
        { dx: 0, dz: -3, w: 20, d: 8, h: 14, rot: -0.08 },
        { dx: 4, dz: 4, w: 12, d: 8, h: 18, rot: -0.08 },
        { dx: -7, dz: 4, w: 6, d: 6, h: 9, rot: -0.08 },
      ],
    },
    {
      id: 'B10',
      name: '生活配套楼（商业/餐饮）',
      position: { x: 12, y: 0, z: 76 },
      size: { w: 26, d: 14, h: 8 },
      style: 'stone',
      floors: 2,
      area: 5600,
      companies: ['邻里食集', '便利优选', '运动驿站'],
      energy: 1200,
      blocks: [
        { dx: 0, dz: 0, w: 26, d: 10, h: 8, rot: 0.12 },
        { dx: -8, dz: 8, w: 10, d: 7, h: 5, rot: 0.12 },
      ],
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
