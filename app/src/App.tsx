import { useState } from "react";
import { Button, Input, Layout, Menu, Tag, Space } from "tdesign-react";
import UatDialog from "./components/UatDialog";
import { PAGE_IDS, PAGE_NAMES, type PageId } from "./mock";
import {
  CompaniesPage,
  ContactsPage,
  EventsPage,
  KnowledgePage,
  LeadsPage,
  OpportunitiesPage,
  OverviewPage,
  PermissionsPage,
  ResourcesPage,
  SopPage,
} from "./pages";

function renderPage(pageId: PageId) {
  switch (pageId) {
    case "overview":
      return <OverviewPage />;
    case "companies":
      return <CompaniesPage />;
    case "contacts":
      return <ContactsPage />;
    case "leads":
      return <LeadsPage />;
    case "opportunities":
      return <OpportunitiesPage />;
    case "resources":
      return <ResourcesPage />;
    case "events":
      return <EventsPage />;
    case "sop":
      return <SopPage />;
    case "knowledge":
      return <KnowledgePage />;
    case "permissions":
      return <PermissionsPage />;
    default:
      return null;
  }
}

export default function App() {
  const queryPage = new URLSearchParams(window.location.search).get("page") as PageId | null;
  const [pageId, setPageId] = useState<PageId>(queryPage && PAGE_IDS.includes(queryPage) ? queryPage : "overview");
  const [collapsed, setCollapsed] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <Layout className="app-layout">
      <Layout.Header className="app-header">
        <div className="brand">
          <span className="brand-mark">MW</span>
          <span className="brand-text">
            <strong>会员空间平台 · 工作台</strong>
            <small>多分辨率验收样例</small>
          </span>
        </div>
        <Input className="app-search" placeholder="搜索会员、线索、知识条目" />
        <div className="header-spacer" />
        <Tag theme="success">测试环境 · 虚构数据</Tag>
        <Button
          id="sidebarToggle"
          data-testid="sidebarToggle"
          variant="outline"
          onClick={() => setCollapsed((value) => !value)}
        >
          {collapsed ? "展开导航" : "折叠导航"}
        </Button>
      </Layout.Header>
      <Layout className="app-body">
        <div
          className="uat-sidebar-wrap"
          id="sidebar"
          data-testid="sidebar"
          style={{ width: collapsed ? 64 : 232, flex: `0 0 ${collapsed ? 64 : 232}px` }}
        >
          <Layout.Aside className="uat-sidebar" style={{ width: "100%", height: "100%" }}>
            <Menu
              theme="dark"
              value={pageId}
              collapsed={collapsed}
              onChange={(value) => setPageId(value as PageId)}
              style={{ width: "100%", height: "100%" }}
            >
              {PAGE_IDS.map((id) => (
                <Menu.MenuItem key={id} value={id}>
                  {PAGE_NAMES[id]}
                </Menu.MenuItem>
              ))}
            </Menu>
          </Layout.Aside>
        </div>
        <Layout.Content className="app-content">
          <div className="page-top">
            <div className="page-title-block">
              <div className="page-eyebrow">工作台 / {PAGE_NAMES[pageId]}</div>
              <h1 className="page-title">{PAGE_NAMES[pageId]}</h1>
              <div className="page-subtitle">S4-UAT-009 多分辨率与缩放检查样例页面</div>
            </div>
            <Space className="page-actions">
              <Button id="createButton" data-testid="createButton" theme="primary" onClick={() => setDialogOpen(true)}>
                新建 / 编辑
              </Button>
            </Space>
          </div>
          <div id="pageContent" data-testid="pageContent">
            {renderPage(pageId)}
          </div>
        </Layout.Content>
      </Layout>
      <UatDialog visible={dialogOpen} pageId={pageId} onClose={() => setDialogOpen(false)} />
    </Layout>
  );
}