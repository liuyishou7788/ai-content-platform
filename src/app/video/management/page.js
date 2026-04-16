"use client";

import { useEffect, useState } from "react";
import api from "../../../lib/api";

export default function VideoManagementPage() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [form, setForm] = useState({
    title: "", type: "short", duration: 60, status: "draft",
    platform: "", description: "",
  });
  const [scriptForm, setScriptForm] = useState({ topic: "", duration: 60, style: "吸引人" });

  const loadVideos = () => {
    setLoading(true);
    api.listVideos()
      .then(setVideos)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadVideos(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createVideo({ ...form, duration: parseInt(form.duration) || 60 });
      setShowModal(false);
      setForm({ title: "", type: "short", duration: 60, status: "draft", platform: "", description: "" });
      loadVideos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("确定删除？")) return;
    try {
      await api.deleteVideo(id);
      loadVideos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGenerateScript = async (e) => {
    e.preventDefault();
    setAiLoading(true);
    setAiResult(null);
    try {
      const result = await api.generateVideoScript(scriptForm.topic, scriptForm.duration, scriptForm.style);
      setAiResult(result.script);
    } catch (err) {
      setAiResult(`错误: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <div className="loading">加载中...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">视频管理</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ 新建视频</button>
      </div>

      {error && <div style={{ color: "#ff4d4f", marginBottom: 16 }}>错误: {error}</div>}

      {videos.length > 0 ? (
        <table className="data-table">
          <thead>
            <tr>
              <th>标题</th>
              <th>类型</th>
              <th>时长(秒)</th>
              <th>状态</th>
              <th>播放</th>
              <th>点赞</th>
              <th>平台</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {videos.map((v) => (
              <tr key={v.id}>
                <td>{v.title}</td>
                <td>{v.type}</td>
                <td>{v.duration}</td>
                <td><span className={`status-badge status-${v.status}`}>{v.status}</span></td>
                <td>{v.views}</td>
                <td>{v.likes}</td>
                <td>{v.platform || "-"}</td>
                <td>
                  <div className="actions">
                    <button className="btn btn-danger" onClick={() => handleDelete(v.id)}>删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state"><p>暂无视频</p></div>
      )}

      {/* AI Script Generator */}
      <div className="ai-section">
        <h3>AI 视频脚本生成</h3>
        <form onSubmit={handleGenerateScript}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 120px", gap: 12 }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label>主题</label>
              <input
                value={scriptForm.topic}
                onChange={(e) => setScriptForm({ ...scriptForm, topic: e.target.value })}
                placeholder="输入视频主题"
                required
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>时长(秒)</label>
              <input
                type="number"
                value={scriptForm.duration}
                onChange={(e) => setScriptForm({ ...scriptForm, duration: parseInt(e.target.value) || 60 })}
              />
            </div>
            <div className="form-group" style={{ margin: 0 }}>
              <label>风格</label>
              <input
                value={scriptForm.style}
                onChange={(e) => setScriptForm({ ...scriptForm, style: e.target.value })}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ marginTop: 12 }} disabled={aiLoading}>
            {aiLoading ? "生成中..." : "生成脚本"}
          </button>
        </form>
        {aiResult && <div className="ai-output">{aiResult}</div>}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>新建视频</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>标题</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                <div className="form-group">
                  <label>类型</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option value="short">短视频</option>
                    <option value="long">长视频</option>
                    <option value="live">直播</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>时长(秒)</label>
                  <input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>状态</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="draft">草稿</option>
                    <option value="published">已发布</option>
                    <option value="archived">归档</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>平台</label>
                <input value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} />
              </div>
              <div className="form-group">
                <label>描述</label>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>取消</button>
                <button type="submit" className="btn btn-primary">创建</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
