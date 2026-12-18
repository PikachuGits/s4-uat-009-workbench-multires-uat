import {
  Button,
  Card,
  Col,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Tree,
} from "tdesign-react";
import type { PrimaryTableCol } from "tdesign-react";
import ResponsiveChart from "./components/ResponsiveChart";
import {
  boardColumns,
  boardStages,
  companies,
  contacts,
  events,
  knowledgeItems,
  knowledgeTree,
  leads,
  resources,
  roles,
  sopRows,
  trendSeries,
} from "./mock";

function actionColumn<T extends { id: string }>(): PrimaryTableCol<T> {
  return {
    colKey: "action",
    title: "操作",
    width: 150,
    fixed: "right",
    cell: () => (
      <Space size="small">
        <Button variant="text" size="small" theme="primary">
          查看
        </Button>
        <Button variant="text" size="small" theme="primary">
          编辑
        </Button>
      </Space>
    ),
  };
}

function tagTheme(value: string): "success" | "warning" | "danger" | "default" | "primary" {
  if (["活跃", "已完成", "已排期", "启用", "签约落地"].includes(value)) return "success";
  if (["续费待办", "进行中", "已联系", "待确认"].includes(value)) return "primary";
  if (["已逾期", "高"].includes(value)) return "danger";
  if (["待处理", "方案中", "商务谈判"].includes(value)) return "warning";
  return "default";
}

export function OverviewPage() {
  const tableCols: PrimaryTableCol<(typeof companies)[number]>[] = [
    { colKey: "name", title: "会员企业", width: 260, ellipsis: true, fixed: "left" },
    { colKey: "level", title: "会员等级", width: 120 },
    { colKey: "industry", title: "所属行业", width: 130 },
    { colKey: "city", title: "所在区域", width: 120 },
    { colKey: "contact", title: "联系人", width: 110 },
    { colKey: "manager", title: "跟进顾问", width: 110 },
    { colKey: "renewAt", title: "到期日", width: 120 },
    {
      colKey: "status",
      title: "状态",
      width: 110,
      cell: ({ row }) => <Tag theme={tagTheme(row.status)}>{row.status}</Tag>,
    },
  ];
  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Row gutter={16}>
        {[
          { title: "会员企业", value: 128, unit: "家", note: "较上月 +6" },
          { title: "活跃联系人", value: 356, unit: "人", note: "近 30 天 +24" },
          { title: "进行中商机", value: 42, unit: "个", note: "预计金额 320 万" },
          { title: "待办 SOP", value: 17, unit: "项", note: "今日到期 3 项" },
        ].map((stat) => (
          <Col key={stat.title} xs={12} sm={12} md={6} lg={6} xl={3}>
            <Card bordered style={{ height: "100%" }}>
              <Statistic title={stat.title} value={stat.value} suffix={`${stat.unit} · ${stat.note}`} />
            </Card>
          </Col>
        ))}
      </Row>
      <Row gutter={16}>
        <Col xs={12} md={12} lg={8} xl={8}>
          <Card title="会员活跃趋势" bordered>
            <ResponsiveChart />
            <div className="chart-legend">
              {trendSeries.map((item) => (
                <span key={item.label}>
                  {item.label}：{item.value}
                </span>
              ))}
            </div>
          </Card>
        </Col>
        <Col xs={12} md={12} lg={4} xl={4}>
          <Card title="近期关注" bordered>
            <ul className="plain-list">
              {["3 家企业本周到期续约", "2 场会员活动待确认名单", "5 条招商线索待分派", "知识库 2 篇 SOP 待评审"].map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </Card>
        </Col>
      </Row>
      <Card title="重点会员企业" bordered>
        <Table
          data={companies.slice(0, 8)}
          columns={tableCols}
          rowKey="id"
          size="medium"
          hover
          tableLayout="fixed"
          data-testid="uat-table"
        />
      </Card>
    </Space>
  );
}

export function CompaniesPage() {
  const cols: PrimaryTableCol<(typeof companies)[number]>[] = [
    { colKey: "id", title: "企业编号", width: 110, fixed: "left" },
    { colKey: "name", title: "企业名称", width: 280, fixed: "left", ellipsis: true },
    { colKey: "level", title: "会员等级", width: 120 },
    { colKey: "industry", title: "所属行业", width: 130 },
    { colKey: "city", title: "所在区域", width: 120 },
    { colKey: "contact", title: "联系人", width: 110 },
    { colKey: "phone", title: "联系电话", width: 140 },
    { colKey: "manager", title: "跟进顾问", width: 110 },
    { colKey: "credit", title: "信用分", width: 100 },
    { colKey: "joinedAt", title: "入会日期", width: 120 },
    { colKey: "renewAt", title: "续费日期", width: 120 },
    {
      colKey: "status",
      title: "状态",
      width: 110,
      cell: ({ row }) => <Tag theme={tagTheme(row.status)}>{row.status}</Tag>,
    },
    actionColumn<(typeof companies)[number]>(),
  ];
  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Card bordered>
        <div className="filter-bar">
          <Input placeholder="搜索企业名称" style={{ width: 220 }} />
          <Select placeholder="会员等级" options={["钻石会员", "金牌会员", "银牌会员", "普通会员"].map((v) => ({ label: v, value: v }))} style={{ width: 160 }} />
          <Select placeholder="所在区域" options={["滨海新区", "高新区", "和平区"].map((v) => ({ label: v, value: v }))} style={{ width: 160 }} />
          <Button theme="primary">查询</Button>
          <Button variant="outline">重置</Button>
        </div>
      </Card>
      <Card title="会员企业列表（宽表 · 固定列）" bordered>
        <Table data={companies} columns={cols} rowKey="id" size="medium" hover tableLayout="fixed" data-testid="uat-table" />
      </Card>
    </Space>
  );
}

export function ContactsPage() {
  const cols: PrimaryTableCol<(typeof contacts)[number]>[] = [
    { colKey: "name", title: "姓名", width: 140, fixed: "left" },
    { colKey: "company", title: "所属企业", width: 280, ellipsis: true },
    { colKey: "title", title: "职务", width: 130 },
    { colKey: "email", title: "邮箱", width: 220, ellipsis: true },
    { colKey: "phoneMasked", title: "手机号（掩码）", width: 160 },
    { colKey: "wechat", title: "微信", width: 150 },
    { colKey: "city", title: "所在区域", width: 120 },
    {
      colKey: "tag",
      title: "标签",
      width: 120,
      cell: ({ row }) => <Tag theme={row.tag === "核心联系人" ? "primary" : "default"}>{row.tag}</Tag>,
    },
    { colKey: "updatedAt", title: "最近更新", width: 130 },
    actionColumn<(typeof contacts)[number]>(),
  ];
  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Card bordered>
        <div className="filter-bar">
          <Input placeholder="搜索姓名 / 企业" style={{ width: 240 }} />
          <Select placeholder="所在区域" options={["滨海新区", "高新区", "和平区"].map((v) => ({ label: v, value: v }))} style={{ width: 160 }} />
          <Select placeholder="标签" options={["核心联系人", "普通"].map((v) => ({ label: v, value: v }))} style={{ width: 160 }} />
          <Button theme="primary">查询</Button>
        </div>
      </Card>
      <Card title="联系人名册" bordered>
        <Table data={contacts} columns={cols} rowKey="id" size="medium" hover tableLayout="fixed" data-testid="uat-table" />
      </Card>
    </Space>
  );
}

export function LeadsPage() {
  const cols: PrimaryTableCol<(typeof leads)[number]>[] = [
    { colKey: "id", title: "线索编号", width: 110, fixed: "left" },
    { colKey: "company", title: "企业名称", width: 260, fixed: "left", ellipsis: true },
    { colKey: "source", title: "来源渠道", width: 130 },
    {
      colKey: "stage",
      title: "线索阶段",
      width: 130,
      cell: ({ row }) => <Tag theme={tagTheme(row.stage)}>{row.stage}</Tag>,
    },
    { colKey: "owner", title: "负责人", width: 110 },
    { colKey: "city", title: "所在区域", width: 120 },
    { colKey: "budget", title: "意向预算", width: 130 },
    { colKey: "nextAction", title: "下一步动作", width: 140 },
    { colKey: "updatedAt", title: "最近更新", width: 130 },
    actionColumn<(typeof leads)[number]>(),
  ];
  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Card bordered>
        <div className="filter-bar">
          <Input placeholder="搜索线索企业" style={{ width: 220 }} />
          <Select placeholder="线索阶段" options={["新线索", "已联系", "需求确认", "方案中"].map((v) => ({ label: v, value: v }))} style={{ width: 150 }} />
          <Select placeholder="负责人" options={["顾问甲", "顾问乙", "顾问丙"].map((v) => ({ label: v, value: v }))} style={{ width: 150 }} />
          <Button theme="primary">查询</Button>
          <Button variant="outline">导出</Button>
        </div>
      </Card>
      <Card title="招商线索列表" bordered>
        <Table data={leads} columns={cols} rowKey="id" size="medium" hover tableLayout="fixed" data-testid="uat-table" />
      </Card>
    </Space>
  );
}

export function OpportunitiesPage() {
  return (
    <Card title="商机看板（多阶段列）" bordered>
      <div className="kanban-scroll" data-testid="kanban-scroll">
        <div className="kanban-board">
          {boardStages.map((stage, idx) => (
            <div className="kanban-column" data-testid="kanban-column" key={stage}>
              <Card
                bordered
                title={
                  <Space size="small">
                    <span>{stage}</span>
                    <Tag size="small">{boardColumns[idx].length}</Tag>
                  </Space>
                }
              >
                <Space direction="vertical" size="medium" style={{ width: "100%" }}>
                  {boardColumns[idx].map((card) => (
                    <Card key={card.id} size="small" bordered className="kanban-card">
                      <div className="kanban-card-title">{card.title}</div>
                      <div className="kanban-card-company">{card.company}</div>
                      <div className="kanban-card-meta">
                        <span>{card.amount}</span>
                        <Tag size="small" theme={tagTheme(stage)}>
                          {card.tag}
                        </Tag>
                      </div>
                      <div className="kanban-card-owner">负责人：{card.owner}</div>
                    </Card>
                  ))}
                </Space>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

export function ResourcesPage() {
  const cols: PrimaryTableCol<(typeof resources)[number]>[] = [
    { colKey: "id", title: "编号", width: 110, fixed: "left" },
    { colKey: "title", title: "资源标题", width: 320, fixed: "left", ellipsis: true },
    { colKey: "category", title: "资源分类", width: 130 },
    { colKey: "owner", title: "维护人", width: 110 },
    { colKey: "updatedAt", title: "最近更新", width: 130 },
    { colKey: "summary", title: "摘要", width: 360, ellipsis: true },
    actionColumn<(typeof resources)[number]>(),
  ];
  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Row gutter={[16, 16]}>
        {resources.slice(0, 6).map((item) => (
          <Col key={item.id} xs={24} sm={12} md={8} lg={8} xl={8}>
            <Card bordered title={item.title} subtitle={item.category} style={{ height: "100%" }}>
              <p className="resource-summary">{item.summary}</p>
              <div className="resource-meta">
                <Tag size="small" theme="primary">
                  {item.category}
                </Tag>
                <span>{item.updatedAt}</span>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
      <Card title="资源明细" bordered>
        <Table data={resources} columns={cols} rowKey="id" size="medium" hover tableLayout="fixed" data-testid="uat-table" />
      </Card>
    </Space>
  );
}

export function EventsPage() {
  const cols: PrimaryTableCol<(typeof events)[number]>[] = [
    { colKey: "id", title: "预约编号", width: 110, fixed: "left" },
    { colKey: "title", title: "活动名称", width: 300, fixed: "left", ellipsis: true },
    { colKey: "time", title: "开始时间", width: 150 },
    { colKey: "place", title: "活动地点", width: 260, ellipsis: true },
    { colKey: "owner", title: "负责人", width: 110 },
    {
      colKey: "status",
      title: "状态",
      width: 110,
      cell: ({ row }) => <Tag theme={tagTheme(row.status)}>{row.status}</Tag>,
    },
    actionColumn<(typeof events)[number]>(),
  ];
  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Row gutter={16}>
        <Col xs={12} md={6} lg={6} xl={6}>
          <Card bordered>
            <Statistic title="本月活动" value={12} suffix="场" />
          </Card>
        </Col>
        <Col xs={12} md={6} lg={6} xl={6}>
          <Card bordered>
            <Statistic title="待确认预约" value={3} suffix="条" />
          </Card>
        </Col>
        <Col xs={12} md={6} lg={6} xl={6}>
          <Card bordered>
            <Statistic title="参与人次" value={486} suffix="人" />
          </Card>
        </Col>
        <Col xs={12} md={6} lg={6} xl={6}>
          <Card bordered>
            <Statistic title="场地使用率" value={72} suffix="%" />
          </Card>
        </Col>
      </Row>
      <Card title="活动与预约列表" bordered>
        <Table data={events} columns={cols} rowKey="id" size="medium" hover tableLayout="fixed" data-testid="uat-table" />
      </Card>
    </Space>
  );
}

export function SopPage() {
  const cols: PrimaryTableCol<(typeof sopRows)[number]>[] = [
    { colKey: "id", title: "编号", width: 110, fixed: "left" },
    { colKey: "title", title: "待办事项", width: 320, fixed: "left", ellipsis: true },
    { colKey: "module", title: "所属模块", width: 130 },
    { colKey: "owner", title: "负责人", width: 110 },
    { colKey: "dueDate", title: "截止日期", width: 130 },
    {
      colKey: "priority",
      title: "优先级",
      width: 100,
      cell: ({ row }) => <Tag theme={tagTheme(row.priority)}>{row.priority}</Tag>,
    },
    {
      colKey: "status",
      title: "状态",
      width: 110,
      cell: ({ row }) => <Tag theme={tagTheme(row.status)}>{row.status}</Tag>,
    },
    { colKey: "progress", title: "进度(%)", width: 110 },
    actionColumn<(typeof sopRows)[number]>(),
  ];
  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Card bordered>
        <div className="filter-bar">
          <Input placeholder="搜索待办事项" style={{ width: 240 }} />
          <Select placeholder="所属模块" options={["会员运营", "活动执行", "招商跟进", "知识沉淀"].map((v) => ({ label: v, value: v }))} style={{ width: 160 }} />
          <Select placeholder="状态" options={["待处理", "进行中", "已完成", "已逾期"].map((v) => ({ label: v, value: v }))} style={{ width: 160 }} />
          <Button theme="primary">查询</Button>
        </div>
      </Card>
      <Card title="SOP 待办列表" bordered>
        <Table data={sopRows} columns={cols} rowKey="id" size="medium" hover tableLayout="fixed" data-testid="uat-table" />
      </Card>
    </Space>
  );
}

export function KnowledgePage() {
  const cols: PrimaryTableCol<(typeof knowledgeItems)[number]>[] = [
    { colKey: "id", title: "编号", width: 110, fixed: "left" },
    { colKey: "title", title: "条目名称", width: 300, fixed: "left", ellipsis: true },
    { colKey: "category", title: "分类", width: 130 },
    { colKey: "version", title: "版本", width: 100 },
    { colKey: "owner", title: "维护人", width: 110 },
    { colKey: "updatedAt", title: "最近更新", width: 130 },
    actionColumn<(typeof knowledgeItems)[number]>(),
  ];
  return (
    <Row gutter={16}>
      <Col xs={24} md={8} lg={6} xl={6}>
        <Card title="知识分类" bordered>
          <Tree data={knowledgeTree} expandAll />
        </Card>
      </Col>
      <Col xs={24} md={16} lg={18} xl={18}>
        <Card title="知识条目" bordered>
          <Table data={knowledgeItems} columns={cols} rowKey="id" size="medium" hover tableLayout="fixed" data-testid="uat-table" />
        </Card>
      </Col>
    </Row>
  );
}

export function PermissionsPage() {
  const cols: PrimaryTableCol<(typeof roles)[number]>[] = [
    { colKey: "id", title: "角色编号", width: 120, fixed: "left" },
    { colKey: "role", title: "角色名称", width: 160, fixed: "left" },
    { colKey: "scope", title: "角色范围", width: 120 },
    { colKey: "members", title: "成员数", width: 100 },
    { colKey: "modules", title: "模块授权", width: 320, ellipsis: true },
    { colKey: "dataScope", title: "数据权限", width: 140 },
    { colKey: "updatedAt", title: "最近更新", width: 130 },
    {
      colKey: "status",
      title: "状态",
      width: 110,
      cell: ({ row }) => <Tag theme={tagTheme(row.status)}>{row.status}</Tag>,
    },
    actionColumn<(typeof roles)[number]>(),
  ];
  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Row gutter={16}>
        <Col xs={12} md={6}><Card bordered><Statistic title="角色总数" value={9} suffix="个" /></Card></Col>
        <Col xs={12} md={6}><Card bordered><Statistic title="启用角色" value={7} suffix="个" /></Card></Col>
        <Col xs={12} md={6}><Card bordered><Statistic title="授权成员" value={24} suffix="人" /></Card></Col>
        <Col xs={12} md={6}><Card bordered><Statistic title="待审批变更" value={2} suffix="项" /></Card></Col>
      </Row>
      <Card title="角色权限列表" bordered>
        <Table data={roles} columns={cols} rowKey="id" size="medium" hover tableLayout="fixed" data-testid="uat-table" />
      </Card>
    </Space>
  );
}