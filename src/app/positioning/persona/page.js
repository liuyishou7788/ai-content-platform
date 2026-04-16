"use client";

import { useEffect, useState } from "react";
import api from "../../../lib/api";

export default function PersonaPage() {
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [form, setForm] = useState({ name: "", category: "", description: "", tags: "" });
  const [aiForm, setAiForm] = useState({ product_info: "", target_audience: "" });

  const loadPersonas = () => {
    setLoading(true);
    api.listPersonas()
      .then(setPersonas)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadPersonas(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const tags = form.tags.split(",").map((t) => t.trim()).filter(Boolean);
      await api.createPersona({ ...form, tags });
      setShowModal(false);
      setForm({ name: "", category: "", description: "", tags: "" });
      loadPersonas();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("确定删除这个人设档案？")) return;
    try {
      await api.deletePersona(id);
      loadPersonas();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAiBuild = async (e) => {
    e.preventDefault();
    setAiLoading(true);
    setAiResult(null);
    try {
      const result = await api.aiBuildPersona(aiForm.product_info, aiForm.target_audience);
      setAiResult(result);
      // Auto-save to persona if successful
      if (result.id) {
        loadPersonas();
      }
    } catch (err) {
      setAiResult({ error: err.message });
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <div className="loading">加载中...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">人设档案</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ 新建人设</button>
      </div>

      {error && <div style={{ color: "#ff4d4f", marginBottom: 16 }}>错误: {error}</div>}

      {personas.length > 0 ? (
        <table className="data-table">
          <thead>
            <tr>
              <th>名称</th>
              <th>类别</th>
              <th>描述</th>
              <th>标签</th>
              <th>浏览</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {personas.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.category || "-"}</td>
                <td>{p.description?.slice(0, 60)}{p.description?.length > 60 ? "..." : ""}</td>
                <td>
                  {(p.tags || []).map((t) => <span key={t} className="tag">{t}</span>)}
                </td>
                <td>{p.view_count}</td>
                <td>
                  <div className="actions">
                    <button className="btn btn-danger" onClick={() => handleDelete(p.id)}>删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state">
          <p>暂无人设档案，点击上方按钮创建</p>
        </div>
      )}

      {/* AI Build Modal */}
      <div className="ai-section">
        <h3>AI 构建人设</h3>
        <form onSubmit={handleAiBuild}>
          <div className="form-group">
            <label>产品信息</label>
            <textarea
              rows={3}
              value={aiForm.product_info}
              onChange={(e) => setAiForm({ ...aiForm, product_info: e.target.value })}
              placeholder="描述你的产品或服务..."
            />
          </div>
          <div className="form-group">
            <label>目标受众</label>
            <textarea
              rows={2}
              value={aiForm.target_audience}
              onChange={(e) => setAiForm({ ...aiForm, target_audience: e.target.value })}
              placeholder="描述你的目标用户..."
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={aiLoading}>
            {aiLoading ? "AI 生成中..." : "AI 构建人设"}
          </button>
        </form>
        {aiResult && (
          <div className="ai-output">
            {aiResult.error ? `错误: ${aiResult.error}` : JSON.stringify(aiResult, null, 2)}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>新建人设档案</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>名称</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>类别</label>
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>描述</label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>标签（逗号分隔）</label>
                <input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="如：职场, 成长, 干货"
                />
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
