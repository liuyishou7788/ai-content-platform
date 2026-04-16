"use client";

import { useEffect, useState } from "react";
import api from "../../../lib/api";

export default function EnterprisePage() {
  const [enterprises, setEnterprises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [form, setForm] = useState({
    name: "", industry: "", target_market: "",
    market_position: "", business_model: "", status: "active",
  });
  const [infoInput, setInfoInput] = useState("");

  const loadEnterprises = () => {
    setLoading(true);
    api.listEnterprises()
      .then(setEnterprises)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadEnterprises(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createEnterprise(form);
      setShowModal(false);
      setForm({ name: "", industry: "", target_market: "", market_position: "", business_model: "", status: "active" });
      loadEnterprises();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("确定删除？")) return;
    try {
      await api.deleteEnterprise(id);
      loadEnterprises();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAiAnalyze = async (e) => {
    e.preventDefault();
    setAiLoading(true);
    setAiResult(null);
    try {
      const result = await api.aiAnalyzeEnterprise(infoInput);
      setAiResult(result);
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
        <h1 className="page-title">企业立项</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ 新建企业</button>
      </div>

      {error && <div style={{ color: "#ff4d4f", marginBottom: 16 }}>错误: {error}</div>}

      {enterprises.length > 0 ? (
        <table className="data-table">
          <thead>
            <tr>
              <th>名称</th>
              <th>行业</th>
              <th>目标市场</th>
              <th>市场定位</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {enterprises.map((e) => (
              <tr key={e.id}>
                <td>{e.name}</td>
                <td>{e.industry || "-"}</td>
                <td>{e.target_market || "-"}</td>
                <td>{e.market_position || "-"}</td>
                <td><span className={`status-badge status-${e.status}`}>{e.status}</span></td>
                <td>
                  <div className="actions">
                    <button className="btn btn-danger" onClick={() => handleDelete(e.id)}>删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state"><p>暂无企业档案</p></div>
      )}

      {/* AI Analyze */}
      <div className="ai-section">
        <h3>AI 企业分析</h3>
        <form onSubmit={handleAiAnalyze}>
          <div className="form-group">
            <label>企业信息</label>
            <textarea
              rows={4}
              value={infoInput}
              onChange={(e) => setInfoInput(e.target.value)}
              placeholder="输入企业相关信息..."
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={aiLoading}>
            {aiLoading ? "AI 分析中..." : "AI 分析"}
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
            <h2>新建企业档案</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>名称</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>行业</label>
                <input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
              </div>
              <div className="form-group">
                <label>目标市场</label>
                <input value={form.target_market} onChange={(e) => setForm({ ...form, target_market: e.target.value })} />
              </div>
              <div className="form-group">
                <label>市场定位</label>
                <input value={form.market_position} onChange={(e) => setForm({ ...form, market_position: e.target.value })} />
              </div>
              <div className="form-group">
                <label>商业模式</label>
                <input value={form.business_model} onChange={(e) => setForm({ ...form, business_model: e.target.value })} />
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
