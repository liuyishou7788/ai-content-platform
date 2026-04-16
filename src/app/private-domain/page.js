"use client";

import { useEffect, useState } from "react";
import api from "../../lib/api";

export default function PrivateDomainPage() {
  const [fans, setFans] = useState(null);
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getPrivateDomainFans(),
      api.getPrivateDomainContent(),
    ]).then(([f, c]) => {
      setFans(f);
      setContent(c);
    }).finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: "总获客量", value: fans?.total_fans || 0, growth: "+18%", sub: "较上月" },
    { label: "今日新增", value: fans?.daily_growth || 0, growth: "+25%", sub: "较昨日" },
    { label: "活跃用户", value: Math.floor((fans?.total_fans || 0) * 0.7), rate: "68.9%", sub: "活跃率" },
    { label: "转化率", value: "3.2%", growth: "+0.3%", sub: "较上月" },
  ];

  const sources = [
    { label: "朋友圈分享", value: 45 },
    { label: "社群引流", value: 28 },
    { label: "视频号导流", value: 15 },
    { label: "私聊主动添加", value: 8 },
    { label: "其他渠道", value: 4 },
  ];

  const contentData = content.length > 0 ? content : [
    { id: 1, title: "早安问候语", sent: 1200, open_rate: 72.5 },
    { id: 2, title: "每周干货分享", sent: 890, open_rate: 65.2 },
    { id: 3, title: "限时福利推送", sent: 650, open_rate: 58.9 },
  ];

  const weekDays = [
    { day: "周一", theme: "早安问候", emoji: "🌅" },
    { day: "周二", theme: "干货分享", emoji: "💡" },
    { day: "周三", theme: "限时福利", emoji: "🎁" },
    { day: "周四", theme: "用户见证", emoji: "🏆" },
    { day: "周五", theme: "互动话题", emoji: "💬" },
    { day: "周六", theme: "读书推荐", emoji: "📚" },
    { day: "周日", theme: "下周预告", emoji: "🔮" },
  ];

  if (loading) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "60vh",
        color: "#888",
        fontSize: 15,
      }}>
        加载中...
      </div>
    );
  }

  return (
    <div>
      {/* Top Header */}
      <div style={{
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        borderRadius: 16,
        padding: "28px 32px",
        marginBottom: 20,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <div>
          <div style={{ fontSize: 24, fontWeight: "bold", color: "#fff", marginBottom: 4 }}>朋友圈获客</div>
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.7)" }}>私域引流 · 内容运营 · 转化追踪</div>
        </div>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 20px",
          background: "rgba(255,255,255,0.15)",
          borderRadius: 10,
          border: "1px solid rgba(255,255,255,0.25)",
        }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#52c41a" }} />
          <span style={{ fontSize: 14, color: "#fff", fontWeight: 500 }}>营销工具</span>
        </div>
      </div>

      {/* Stat Cards Row */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 16,
        marginBottom: 20,
      }}>
        {statCards.map((card, i) => (
          <div key={i} style={{
            background: "#fff",
            borderRadius: 12,
            padding: "20px 24px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}>
            <div style={{ fontSize: 14, color: "#888", marginBottom: 8 }}>{card.label}</div>
            <div style={{ fontSize: 30, fontWeight: "bold", color: "#1a1a2e", marginBottom: 6 }}>
              {typeof card.value === "number" ? card.value.toLocaleString() : card.value}
            </div>
            <div style={{ fontSize: 13, color: "#52c41a", fontWeight: 500 }}>
              {card.growth || card.rate} {card.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Middle: Sources + Content Performance */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 16,
        marginBottom: 20,
      }}>
        {/* Sources */}
        <div style={{
          background: "#fff",
          borderRadius: 12,
          padding: 24,
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        }}>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>获客来源分布</div>
          {sources.map((s) => (
            <div key={s.label} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
                <span style={{ color: "#333" }}>{s.label}</span>
                <span style={{ color: "#888" }}>{s.value}%</span>
              </div>
              <div style={{ background: "#f0f0f0", borderRadius: 4, height: 8, overflow: "hidden" }}>
                <div style={{
                  width: `${s.value}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #667eea, #764ba2)",
                  borderRadius: 4,
                }} />
              </div>
            </div>
          ))}
        </div>

        {/* Content Performance */}
        <div style={{
          background: "#fff",
          borderRadius: 12,
          padding: 24,
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        }}>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>内容表现</div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", fontSize: 13, color: "#888", fontWeight: 500, paddingBottom: 10, borderBottom: "1px solid #f0f0f0" }}>内容标题</th>
                <th style={{ textAlign: "left", fontSize: 13, color: "#888", fontWeight: 500, paddingBottom: 10, borderBottom: "1px solid #f0f0f0" }}>发送量</th>
                <th style={{ textAlign: "left", fontSize: 13, color: "#888", fontWeight: 500, paddingBottom: 10, borderBottom: "1px solid #f0f0f0" }}>打开率</th>
              </tr>
            </thead>
            <tbody>
              {contentData.map((c) => (
                <tr key={c.id}>
                  <td style={{ padding: "12px 0", fontSize: 14, color: "#333", borderBottom: "1px solid #f5f5f5" }}>{c.title}</td>
                  <td style={{ padding: "12px 0", fontSize: 14, color: "#888", borderBottom: "1px solid #f5f5f5" }}>{c.sent.toLocaleString()}</td>
                  <td style={{ padding: "12px 0", borderBottom: "1px solid #f5f5f5" }}>
                    <span style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: c.open_rate > 65 ? "#52c41a" : "#faad14",
                    }}>{c.open_rate}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Week Content Plan */}
      <div style={{
        background: "#fff",
        borderRadius: 12,
        padding: 24,
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>本周朋友圈内容计划</div>
          <button style={{
            padding: "10px 20px",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}>
            AI 生成本周内容
          </button>
        </div>
        <div style={{
          display: "flex",
          gap: 12,
          overflowX: "auto",
          paddingBottom: 8,
        }}>
          {weekDays.map((day) => (
            <div key={day.day} style={{
              flex: "0 0 auto",
              width: 140,
              border: "1px solid #f0f0f0",
              borderRadius: 12,
              padding: 16,
              textAlign: "center",
            }}>
              <div style={{ fontSize: 22, marginBottom: 6 }}>{day.emoji}</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{day.day}</div>
              <div style={{ fontSize: 12, color: "#888" }}>{day.theme}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
