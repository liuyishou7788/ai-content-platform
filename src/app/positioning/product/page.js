"use client";

import { useEffect, useState } from "react";
import api from "../../../lib/api";

export default function ProductPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [form, setForm] = useState({ name: "", category: "", description: "", tags: "", highlights: "" });
  const [descInput, setDescInput] = useState("");

  const loadProducts = () => {
    setLoading(true);
    api.listProducts()
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadProducts(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const tags = form.tags.split(",").map((t) => t.trim()).filter(Boolean);
      const highlights = form.highlights.split(",").map((t) => t.trim()).filter(Boolean);
      await api.createProduct({ ...form, tags, highlights });
      setShowModal(false);
      setForm({ name: "", category: "", description: "", tags: "", highlights: "" });
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("确定删除这个产品档案？")) return;
    try {
      await api.deleteProduct(id);
      loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAiExtract = async (e) => {
    e.preventDefault();
    setAiLoading(true);
    setAiResult(null);
    try {
      const result = await api.aiExtractHighlights(descInput);
      setAiResult(result.highlights);
      // Auto-fill highlights
      if (result.highlights && result.highlights.length > 0) {
        setForm({ ...form, highlights: result.highlights.join(", ") });
      }
    } catch (err) {
      setAiResult([`错误: ${err.message}`]);
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <div className="loading">加载中...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">产品档案</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ 新建产品</button>
      </div>

      {error && <div style={{ color: "#ff4d4f", marginBottom: 16 }}>错误: {error}</div>}

      {products.length > 0 ? (
        <table className="data-table">
          <thead>
            <tr>
              <th>名称</th>
              <th>类别</th>
              <th>描述</th>
              <th>卖点</th>
              <th>标签</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.category || "-"}</td>
                <td>{p.description?.slice(0, 50)}{p.description?.length > 50 ? "..." : ""}</td>
                <td>{(p.highlights || []).slice(0, 2).join(", ")}</td>
                <td>{(p.tags || []).map((t) => <span key={t} className="tag">{t}</span>)}</td>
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
          <p>暂无产品档案，点击上方按钮创建</p>
        </div>
      )}

      {/* AI Extract Highlights */}
      <div className="ai-section">
        <h3>AI 提炼卖点</h3>
        <form onSubmit={handleAiExtract}>
          <div className="form-group">
            <label>产品描述</label>
            <textarea
              rows={4}
              value={descInput}
              onChange={(e) => setDescInput(e.target.value)}
              placeholder="输入产品描述，让 AI 提炼核心卖点..."
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={aiLoading}>
            {aiLoading ? "AI 分析中..." : "AI 提炼卖点"}
          </button>
        </form>
        {aiResult && (
          <div className="ai-output">
            {Array.isArray(aiResult)
              ? aiResult.map((h, i) => <div key={i} style={{ marginBottom: 4 }}>{i + 1}. {h}</div>)
              : aiResult}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>新建产品档案</h2>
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
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>核心卖点（逗号分隔）</label>
                <input
                  value={form.highlights}
                  onChange={(e) => setForm({ ...form, highlights: e.target.value })}
                  placeholder="如：高品质, 低价, 便捷"
                />
              </div>
              <div className="form-group">
                <label>标签（逗号分隔）</label>
                <input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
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
