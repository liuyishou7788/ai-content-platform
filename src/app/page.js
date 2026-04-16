"use client";

import { useEffect, useState } from "react";
import api from "../lib/api";

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getDashboard()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">加载中...</div>;
  if (error) return <div className="loading" style={{ color: "#ff4d4f" }}>加载失败: {error}</div>;

  const { stats, recent_videos } = data;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <h1 className="page-title">数据概览</h1>
          <span style={{
            padding: "4px 12px",
            background: "#e8f0fe",
            color: "#4f8ef7",
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 600,
            border: "1px solid #c3d7fe",
          }}>前台</span>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="label">视频总数</div>
          <div className="value">{stats.video_count}</div>
          <div className="sub">个视频</div>
        </div>
        <div className="stat-card">
          <div className="label">总播放量</div>
          <div className="value">{stats.total_views.toLocaleString()}</div>
          <div className="sub">次</div>
        </div>
        <div className="stat-card">
          <div className="label">总点赞</div>
          <div className="value">{stats.total_likes.toLocaleString()}</div>
          <div className="sub">次</div>
        </div>
        <div className="stat-card">
          <div className="label">渠道数量</div>
          <div className="value">{stats.channel_count}</div>
          <div className="sub">个</div>
        </div>
        <div className="stat-card">
          <div className="label">总粉丝</div>
          <div className="value">{stats.total_followers.toLocaleString()}</div>
          <div className="sub">人</div>
        </div>
        <div className="stat-card">
          <div className="label">待办任务</div>
          <div className="value">{stats.pending_tasks}</div>
          <div className="sub">/ {stats.total_tasks} 总任务</div>
        </div>
        <div className="stat-card">
          <div className="label">人设档案</div>
          <div className="value">{stats.persona_count}</div>
          <div className="sub">个</div>
        </div>
        <div className="stat-card">
          <div className="label">产品档案</div>
          <div className="value">{stats.product_count}</div>
          <div className="sub">个</div>
        </div>
      </div>

      <div className="page-header">
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>最近视频</h2>
      </div>

      {recent_videos && recent_videos.length > 0 ? (
        <table className="data-table">
          <thead>
            <tr>
              <th>标题</th>
              <th>类型</th>
              <th>状态</th>
              <th>播放</th>
              <th>点赞</th>
              <th>平台</th>
            </tr>
          </thead>
          <tbody>
            {recent_videos.map((v) => (
              <tr key={v.id}>
                <td>{v.title}</td>
                <td>{v.type}</td>
                <td>
                  <span className={`status-badge status-${v.status}`}>{v.status}</span>
                </td>
                <td>{v.views}</td>
                <td>{v.likes}</td>
                <td>{v.platform || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state">
          <p>暂无视频数据</p>
        </div>
      )}
    </div>
  );
}
