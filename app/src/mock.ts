// 虚构测试数据：仅用于 S4-UAT-009 多分辨率/缩放验收，不含任何真实个人信息或企业信息。
export const PAGE_IDS = [
  "overview",
  "companies",
  "contacts",
  "leads",
  "opportunities",
  "resources",
  "events",
  "sop",
  "knowledge",
  "permissions",
] as const;

export type PageId = (typeof PAGE_IDS)[number];

export const PAGE_NAMES: Record<PageId, string> = {
  overview: "工作台总览",
  companies: "会员企业",
  contacts: "联系人名册",
  leads: "招商线索",
  opportunities: "商机看板",
  resources: "资源目录",
  events: "活动与预约",
  sop: "SOP 待办",
  knowledge: "知识库",
  permissions: "权限管理",
};

const industries = ["智能制造", "现代物流", "商务服务", "新能源", "文旅会展", "信息技术"];
const cities = ["滨海新区", "高新区", "和平区", "河西区", "南开区", "东丽区"];
const managers = ["顾问甲", "顾问乙", "顾问丙", "顾问丁"];
const levels = ["钻石会员", "金牌会员", "银牌会员", "普通会员"];
const companyPrefixes = ["海河", "云帆", "启明", "远航", "泰达", "津门", "华辰", "北辰"];

export interface CompanyRow {
  id: string;
  name: string;
  industry: string;
  city: string;
  level: string;
  contact: string;
  phone: string;
  joinedAt: string;
  renewAt: string;
  manager: string;
  status: string;
  credit: number;
}

export const companies: CompanyRow[] = Array.from({ length: 16 }, (_, i) => ({
  id: `C-${String(1001 + i)}`,
  name: `虚构${companyPrefixes[i % companyPrefixes.length]}科技有限公司 ${String(i + 1).padStart(2, "0")}`,
  industry: industries[i % industries.length],
  city: cities[i % cities.length],
  level: levels[i % levels.length],
  contact: `联系人${String.fromCharCode(65 + (i % 8))}`,
  phone: `138****${String(1000 + i).slice(-4)}`,
  joinedAt: `2025-${String((i % 12) + 1).padStart(2, "0")}-1${i % 9}`,
  renewAt: `2026-${String((i % 12) + 1).padStart(2, "0")}-1${i % 9}`,
  manager: managers[i % managers.length],
  status: i % 5 === 0 ? "续费待办" : "活跃",
  credit: 60 + ((i * 7) % 40),
}));

export interface ContactRow {
  id: string;
  name: string;
  company: string;
  title: string;
  email: string;
  phoneMasked: string;
  wechat: string;
  city: string;
  tag: string;
  updatedAt: string;
}

export const contacts: ContactRow[] = Array.from({ length: 14 }, (_, i) => ({
  id: `P-${String(2001 + i)}`,
  name: `测试联系人${String.fromCharCode(65 + i)}`,
  company: companies[i % companies.length].name,
  title: i % 3 === 0 ? "总经理" : i % 3 === 1 ? "商务总监" : "采购经理",
  email: `contact${i + 1}@example.test`,
  phoneMasked: `139****${String(2000 + i).slice(-4)}`,
  wechat: `wx_mock_${String(i + 1).padStart(3, "0")}`,
  city: cities[i % cities.length],
  tag: i % 2 === 0 ? "核心联系人" : "普通",
  updatedAt: `2026-11-${String((i % 28) + 1).padStart(2, "0")}`,
}));

export interface LeadRow {
  id: string;
  company: string;
  source: string;
  stage: string;
  owner: string;
  city: string;
  budget: string;
  nextAction: string;
  updatedAt: string;
}

export const leads: LeadRow[] = Array.from({ length: 14 }, (_, i) => ({
  id: `L-${String(3001 + i)}`,
  company: `虚构线索企业${String(i + 1).padStart(2, "0")}有限公司`,
  source: ["官网表单", "渠道转介", "活动报名", "小程序咨询"][i % 4],
  stage: ["新线索", "已联系", "需求确认", "方案中"][i % 4],
  owner: managers[i % managers.length],
  city: cities[i % cities.length],
  budget: `${(20 + i * 5) * 1000} 元`,
  nextAction: ["电话回访", "发送资料", "预约拜访", "方案评审"][i % 4],
  updatedAt: `2026-12-${String((i % 16) + 1).padStart(2, "0")}`,
}));

export interface BoardCard {
  id: string;
  title: string;
  company: string;
  amount: string;
  owner: string;
  tag: string;
}

export const boardStages = ["初步接洽", "方案沟通", "商务谈判", "签约落地"];

export const boardColumns: BoardCard[][] = boardStages.map((_, stageIndex) =>
  Array.from({ length: 3 }, (_, cardIndex) => ({
    id: `O-${stageIndex + 1}${cardIndex + 1}`,
    title: `${["会员权益升级", "产业对接活动", "空间入驻咨询", "联合品牌推广"][cardIndex]} · 卡片${cardIndex + 1}`,
    company: companies[(stageIndex * 3 + cardIndex) % companies.length].name,
    amount: `${(8 + stageIndex * 4 + cardIndex * 2) * 10000} 元`,
    owner: managers[(stageIndex + cardIndex) % managers.length],
    tag: ["重点", "正常", "跟进中"][cardIndex],
  })),
);

export interface ResourceRow {
  id: string;
  title: string;
  category: string;
  owner: string;
  updatedAt: string;
  summary: string;
}

export const resources: ResourceRow[] = Array.from({ length: 9 }, (_, i) => ({
  id: `R-${String(4001 + i)}`,
  title: `虚构产业资源 ${String(i + 1).padStart(2, "0")}：需求与供给对接说明`,
  category: ["场地空间", "政策申报", "融资对接", "技术服务"][i % 4],
  owner: managers[i % managers.length],
  updatedAt: `2026-10-${String((i % 28) + 1).padStart(2, "0")}`,
  summary: "本条目为虚构测试数据，用于验证资源卡片与次级表格在多分辨率下的布局表现。",
}));

export interface EventRow {
  id: string;
  time: string;
  title: string;
  place: string;
  owner: string;
  status: string;
}

export const events: EventRow[] = Array.from({ length: 10 }, (_, i) => ({
  id: `E-${String(5001 + i)}`,
  time: `12-${String((i % 20) + 1).padStart(2, "0")} ${String(9 + (i % 8)).padStart(2, "0")}:00`,
  title: `虚构会员活动 ${String(i + 1).padStart(2, "0")}：产业交流沙龙`,
  place: `${cities[i % cities.length]}会展中心 ${i + 1} 号厅`,
  owner: managers[i % managers.length],
  status: ["待确认", "已排期", "进行中", "已结束"][i % 4],
}));

export interface SopRow {
  id: string;
  title: string;
  module: string;
  owner: string;
  dueDate: string;
  priority: string;
  status: string;
  progress: number;
}

export const sopRows: SopRow[] = Array.from({ length: 14 }, (_, i) => ({
  id: `T-${String(6001 + i)}`,
  title: `虚构 SOP 待办 ${String(i + 1).padStart(2, "0")}：会员走访记录归档`,
  module: ["会员运营", "活动执行", "招商跟进", "知识沉淀"][i % 4],
  owner: managers[i % managers.length],
  dueDate: `2026-12-${String((i % 20) + 1).padStart(2, "0")}`,
  priority: ["高", "中", "低"][i % 3],
  status: ["待处理", "进行中", "已完成", "已逾期"][i % 4],
  progress: 10 + ((i * 13) % 90),
}));

export interface KnowledgeItem {
  id: string;
  title: string;
  category: string;
  version: string;
  owner: string;
  updatedAt: string;
}

export const knowledgeTree = [
  {
    label: "会员运营",
    value: "member-ops",
    children: [
      { label: "入会流程", value: "member-join" },
      { label: "走访记录", value: "member-visit" },
    ],
  },
  {
    label: "活动执行",
    value: "events-ops",
    children: [
      { label: "活动筹备", value: "event-prepare" },
      { label: "现场执行", value: "event-run" },
    ],
  },
  {
    label: "招商业务",
    value: "leads-ops",
    children: [
      { label: "线索分级", value: "lead-grade" },
      { label: "商机评审", value: "opp-review" },
    ],
  },
];

export const knowledgeItems: KnowledgeItem[] = Array.from({ length: 12 }, (_, i) => ({
  id: `K-${String(7001 + i)}`,
  title: `虚构知识条目 ${String(i + 1).padStart(2, "0")}：标准作业指引`,
  category: ["会员运营", "活动执行", "招商业务"][i % 3],
  version: `v1.${i % 5}`,
  owner: managers[i % managers.length],
  updatedAt: `2026-09-${String((i % 28) + 1).padStart(2, "0")}`,
}));

export interface RoleRow {
  id: string;
  role: string;
  scope: string;
  members: number;
  modules: string;
  dataScope: string;
  updatedAt: string;
  status: string;
}

export const roles: RoleRow[] = Array.from({ length: 9 }, (_, i) => ({
  id: `ROLE-${String(8001 + i)}`,
  role: ["空间管理员", "招商主管", "会员顾问", "活动运营", "知识库编辑", "数据只读", "财务查看", "审计员", "访客"][i],
  scope: i % 3 === 0 ? "全平台" : "本部门",
  members: 1 + (i % 6),
  modules: ["会员管理", "招商线索", "活动预约", "知识库", "系统设置"].slice(0, 1 + (i % 5)).join("、"),
  dataScope: ["全部数据", "本部门数据", "仅本人数据"][i % 3],
  updatedAt: `2026-08-${String((i % 28) + 1).padStart(2, "0")}`,
  status: i % 4 === 0 ? "已停用" : "启用",
}));

export const trendSeries = [
  { label: "7月", value: 42 },
  { label: "8月", value: 58 },
  { label: "9月", value: 51 },
  { label: "10月", value: 74 },
  { label: "11月", value: 66 },
  { label: "12月", value: 88 },
];