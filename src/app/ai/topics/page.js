"use client";

import { useEffect, useState } from "react";
import api from "../../../lib/api";

export default function TopicsPage() {
  const [niche, setNiche] = useState("");
  const [count, setCount] = useState(10);
  const [platform, setPlatform] = useState("抖音");
  const [topics, setTopics] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("generate");

  useEffect(() => {
    api.getTrendingTopics()
      .then(setTrending)
      .catch(() => setTrending([]));
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setTopics([]);
    try {
      const data = await api.generateTopics(niche, count, platform);
      setTopics(data.topics || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">热点选题</h1>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        <button
          className={`btn ${activeTab === "generate" ? "btn-primary" : "btn-secondary"}`}
          onClick={() => setActiveTab("generate")}
        >
          AI 选题生成
        </button>
        <button
          className={`btn ${activeTab === "trending" ? "btn-primary" : "btn-secondary"}`}
          onClick={() => setActiveTab("trending")}
        >
          热门榜单
        </button>
      </div>

      {activeTab === "generate" && (
        <div>
          <div className="ai-section" style={{ maxWidth: 700 }}>
            <h3>AI 选题生成</h3>
            <form onSubmit={handleGenerate}>
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>领域 / 赛道</label>
                  <input
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                    placeholder="如：职场成长、美食、旅行"
                    required
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>数量</label>
                  <input
                    type="number"
                    min={5}
                    max={30}
                    value={count}
                    onChange={(e) => setCount(parseInt(e.target.value) || 10)}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label>平台</label>
                  <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
                    <option value="抖音">抖音</option>
                    <option value="小红书">小红书</option>
                    <option value="B站">B站</option>
                    <option value="微信视频号">视频号</option>
                    <option value="快手">快手</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "生成中..." : "生成选题"}
              </button>
            </form>
            {error && <div style={{ color: "#ff4d4f", marginTop: 12 }}>错误: {error}</div>}
          </div>

          {topics.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <h2 style={{ fontSize: 18, marginBottom: 16 }}>生成的选题</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
                {topics.map((t, i) => (
                  <div key={i} style={{
                    background: "#fff",
                    borderRadius: 12,
                    padding: 20,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                  }}>
                    <div style={{ fontWeight: 600, marginBottom: 8, fontSize: 15 }}>
                      {i + 1}. {t.title || t.raw || JSON.stringify(t)}
                    </div>
                    {t.hook && (
                      <div style={{ fontSize: 13, color: "#4f8ef7", marginBottom: 6 }}>
                        <strong>钩子：</strong>{t.hook}
                      </div>
                    )}
                    {t.key_points && (
                      <div style={{ fontSize: 13, color: "#555", marginBottom: 6 }}>
                        <strong>要点：</strong>{Array.isArray(t.key_points) ? t.key_points.join(", ") : t.key_points}
                      </div>
                    )}
                    {t.call_to_action && (
                      <div style={{ fontSize: 12, color: "#52c41a" }}>
                        <strong>CTA：</strong>{t.call_to_action}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "trending" && (
        <div>
          <h2 style={{ fontSize: 18, marginBottom: 16 }}>热门话题榜单</h2>
          <table className="data-table" style={{ maxWidth: 500 }}>
            <thead>
              <tr>
                <th>排名</th>
                <th>话题</th>
                <th>热度</th>
              </tr>
            </thead>
            <tbody>
              {trending.map((t) => (
                <tr key={t.rank}>
                  <td><span style={{ fontWeight: "bold", color: t.rank <= 3 ? "#ff4d4f" : "#888" }}>#{t.rank}</span></td>
                  <td>{t.topic}</td>
                  <td>{t.heat.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
