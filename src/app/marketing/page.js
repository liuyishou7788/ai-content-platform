"use client";

import { useEffect, useState } from "react";
import api from "../../lib/api";

export default function MarketingPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getMarketingCampaigns(),
      api.getMarketingAnalytics(),
    ]).then(([c, a]) => {
      setCampaigns(c);
      setAnalytics(a);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">加载中...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">营销分析</h1>
      </div>

      {/* Stats */}
      {analytics && (
        <div className="stats-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
          <div className="stat-card">
            <div className="label">总播放量</div>
            <div className="value">{analytics.total_views?.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="label">总点赞</div>
            <div className="value">{analytics.total_likes?.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="label">转化率</div>
            <div className="value">{analytics.conversion_rate}%</div>
          </div>
          <div className="stat-card">
            <div className="label">互动率</div>
            <div className="value">{analytics.engagement_rate}%</div>
          </div>
        </div>
      )}

      {/* Campaigns */}
      <div className="page-header" style={{ marginTop: 32 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>营销活动</h2>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>活动名称</th>
            <th>状态</th>
            <th>预算</th>
          </tr>
        </thead>
        <tbody>
          {campaigns.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td><span className={`status-badge status-${c.status}`}>{c.status}</span></td>
              <td>¥{c.budget?.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
