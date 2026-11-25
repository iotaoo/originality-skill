import type { Region, Tier } from './types';

/** 世界服务器（Riot 公共 API 覆盖范围，国服不在其中） */
export const REGIONS: Region[] = ['韩服', '日服', '美服', '欧洲西部'];

/** 区域路由：platform（summoner/league 端点）+ regional（match/account 端点） */
export const REGION_ROUTES: Record<Region, { platform: string; regional: string }> = {
  韩服: { platform: 'kr', regional: 'asia' },
  日服: { platform: 'jp1', regional: 'asia' },
  美服: { platform: 'na1', regional: 'americas' },
  欧洲西部: { platform: 'euw1', regional: 'europe' },
};

/** Riot 段位（含翡翠），未定级不进 Tab */
export const TIERS: Tier[] = ['钢铁', '黄铜', '白银', '黄金', '铂金', '翡翠', '钻石', '大师', '宗师', '王者'];

/** apex 段位：开发者密钥无权限（403） */
export const APEX_TIERS: Tier[] = ['大师', '宗师', '王者'];

export const UNRANKED: Tier = '未定级';

/** 中文段位 → Riot 端点段位值 */
export const TIER_EN: Record<Tier, string> = {
  未定级: 'UNRANKED',
  钢铁: 'IRON',
  黄铜: 'BRONZE',
  白银: 'SILVER',
  黄金: 'GOLD',
  铂金: 'PLATINUM',
  翡翠: 'EMERALD',
  钻石: 'DIAMOND',
  大师: 'MASTER',
  宗师: 'GRANDMASTER',
  王者: 'CHALLENGER',
};

/** 段位 LP 区间 [min, max)（mock 数据源用） */
export const TIER_LP_BAND: Record<Tier, [number, number]> = {
  未定级: [0, 0],
  钢铁: [0, 300],
  黄铜: [300, 700],
  白银: [700, 1100],
  黄金: [1100, 1500],
  铂金: [1500, 1900],
  翡翠: [1900, 2400],
  钻石: [2400, 3000],
  大师: [3000, 5000],
  宗师: [5000, 8000],
  王者: [8000, 15000],
};

/** 段位徽章配色（Tailwind 类名） */
export const TIER_COLORS: Record<Tier, string> = {
  未定级: 'bg-slate-600/25 text-slate-400 border-slate-600/60',
  钢铁: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/60',
  黄铜: 'bg-amber-800/30 text-amber-400 border-amber-800/60',
  白银: 'bg-slate-400/15 text-slate-300 border-slate-500/60',
  黄金: 'bg-yellow-600/20 text-yellow-400 border-yellow-600/60',
  铂金: 'bg-teal-500/15 text-teal-300 border-teal-600/60',
  翡翠: 'bg-emerald-500/15 text-emerald-300 border-emerald-600/60',
  钻石: 'bg-sky-500/15 text-sky-300 border-sky-600/60',
  大师: 'bg-violet-500/15 text-violet-300 border-violet-600/60',
  宗师: 'bg-pink-500/15 text-pink-300 border-pink-600/60',
  王者: 'bg-hextech-gold/20 text-hextech-gold border-hextech-gold/60',
};

export const CHAMPIONS = [
  '亚索', '劫', '锐雯', '李青', '亚托克斯', '菲奥娜', '赵信', '盖伦', '寒冰', '金克丝',
  '薇恩', '伊泽瑞尔', '卢锡安', '卡莎', '拉克丝', '安妮', '阿狸', '辛德拉', '佐伊', '妖姬',
  '锤石', '蕾欧娜', '布隆', '塔姆', '瑟提', '奥恩', '慎', '凯南', '阿兹尔', '奥莉安娜',
  '娜美', '索娜',
];

export const MODES = ['召唤师峡谷 · 排位', '召唤师峡谷 · 匹配', '极地大乱斗'];

/** mock 生成其他玩家的召唤师名（确定性取词） */
export const NAME_PREFIX = [
  '峡谷', '暗影', '疾风', '凛冬', '星辉', '苍穹', '雷霆', '幽谷', '烈焰', '霜语',
  '月落', '断剑', '孤峰', '夜鸦', '赤焰', '青灯', '白狼', '铁砧', '雾隐', '潮汐',
];
export const NAME_SUFFIX = [
  '之刃', '行者', '守望', '猎手', '歌者', '游侠', '骑士', '使徒', '行者', '余晖',
];
