"use client";

import { useEffect, useState } from "react";
import api from "../../lib/api";

export default function BossPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getBossOverview()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">加载中...</div>;
  if (!data) return <div className="loading" style={{ color: "#ff4d4f" }}>加载失败</div>;

  const cards = [
    { label: "视频总数", value: data.video_count, icon: "🎬" },
    { label: "渠道数量", value: data.channel_count, icon: "📡" },
    { label: "待办任务", value: data.pending_tasks, icon: "📋" },
    { label: "人设档案", value: data.persona_count, icon: "👤" },
    { label: "产品档案", value: data.product_count, icon: "📦" },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Boss 视图</h1>
        <span style={{ fontSize: 13, color: "#888" }}>数据概览 · 实时更新</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 20 }}>
        {cards.map((c) => (
          <div key={c.label} style={{
            background: "#fff",
            borderRadius: 16,
            padding: 28,
            textAlign: "center",
            boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
          }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>{c.icon}</div>
            <div style={{ fontSize: 36, fontWeight: "bold", color: "#1a1a2e" }}>{c.value}</div>
            <div style={{ fontSize: 13, color: "#888", marginTop: 8 }}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div style={{ marginTop: 32 }}>
        <h2 style={{ fontSize: 18, marginBottom: 16 }}>快速跳转</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {[
            { label: "人设档案", href: "/positioning/persona", color: "#4f8ef7" },
            { label: "产品档案", href: "/positioning/product", color: "#52c41a" },
            { label: "视频管理", href: "/video/management", color: "#faad14" },
            { label: "AI 对话", href: "/ai/chat", color: "#722ed1" },
            { label: "AI 文案", href: "/ai/copywriting", color: "#eb2f96" },
            { label: "热点选题", href: "/ai/topics", color: "#fa541c" },
            { label: "渠道任务", href: "/channel-tasks/management", color: "#13c2c2" },
            { label: "管理后台", href: "/admin", color: "#1a1a2e" },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              style={{
                display: "block",
                padding: "16px 20px",
                background: link.color,
                color: "#fff",
                borderRadius: 10,
                textAlign: "center",
                textDecoration: "none",
                fontWeight: 500,
                fontSize: 14,
              }}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
