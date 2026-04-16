"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const FRONTEND_ITEMS = [
  { label: "首页", href: "/" },
  { label: "Boss视图", href: "/boss" },
  { divider: true, label: "账号定位" },
  { label: "人设档案", href: "/positioning/persona" },
  { label: "产品档案", href: "/positioning/product" },
  { label: "企业立项", href: "/positioning/enterprise" },
  { divider: true, label: "内容管理" },
  { label: "资产管理", href: "/assets" },
  { label: "视频管理", href: "/video/management" },
  { label: "渠道任务", href: "/channel-tasks/management" },
  { divider: true, label: "AI 助手" },
  { label: "AI 对话", href: "/ai/chat" },
  { label: "AI 文案", href: "/ai/copywriting" },
  { label: "热点选题", href: "/ai/topics" },
  { divider: true, label: "运营分析" },
  { label: "营销分析", href: "/marketing" },
  { label: "朋友圈获客", href: "/private-domain" },
];

const BACKEND_ITEMS = [
  { label: "数据管理", href: "/admin" },
];

export default function Sidebar() {
  const pathname = usePathname();

  const renderNavItem = (item, i) => {
    if (item.divider) {
      return (
        <li key={i}>
          <span style={{
            display: "block",
            padding: "12px 20px 4px",
            fontSize: 11,
            color: "rgba(255,255,255,0.3)",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}>
            {item.label}
          </span>
        </li>
      );
    }
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          className={pathname === item.href ? "active" : ""}
        >
          {item.label}
        </Link>
      </li>
    );
  };

  return (
    <nav className="sidebar">
      <div className="logo">AI 内容中台</div>

      {/* 前台 */}
      <div style={{
        padding: "0 12px",
        marginBottom: 8,
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "6px 8px",
          background: "rgba(79, 142, 247, 0.15)",
          borderRadius: 6,
          marginBottom: 4,
        }}>
          <span style={{ fontSize: 12, color: "#4f8ef7", fontWeight: 600 }}>前台</span>
          <span style={{ fontSize: 10, color: "rgba(79,142,247,0.6)" }}>用户工作台</span>
        </div>
      </div>

      <ul className="nav-list">
        {FRONTEND_ITEMS.map(renderNavItem)}
      </ul>

      {/* 分隔线 */}
      <div style={{
        margin: "12px 20px",
        borderTop: "1px solid rgba(255,255,255,0.1)",
      }} />

      {/* 后台 */}
      <div style={{
        padding: "0 12px",
        marginBottom: 8,
      }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "6px 8px",
          background: "rgba(255, 77, 79, 0.15)",
          borderRadius: 6,
          marginBottom: 4,
        }}>
          <span style={{ fontSize: 12, color: "#ff4d4f", fontWeight: 600 }}>后台</span>
          <span style={{ fontSize: 10, color: "rgba(255,77,79,0.6)" }}>管理端</span>
        </div>
      </div>

      <ul className="nav-list">
        {BACKEND_ITEMS.map(renderNavItem)}
      </ul>

      {/* 底部版本信息 */}
      <div style={{
        position: "absolute",
        bottom: 20,
        left: 0,
        right: 0,
        padding: "0 20px",
        fontSize: 11,
        color: "rgba(255,255,255,0.2)",
        textAlign: "center",
      }}>
        AI 内容中台 v1.0
      </div>
    </nav>
  );
}
