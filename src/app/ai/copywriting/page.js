"use client";

import { useState } from "react";
import api from "../../../lib/api";

export default function CopywritingPage() {
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState("friendly");
  const [length, setLength] = useState("medium");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);

  // Prohibited word check
  const [checkText, setCheckText] = useState("");
  const [checkResult, setCheckResult] = useState(null);
  const [checkLoading, setCheckLoading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setCopySuccess(false);
    try {
      const data = await api.generateCopywriting(topic, style, length);
      setResult(data.content);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCheck = async (e) => {
    e.preventDefault();
    setCheckLoading(true);
    setCheckResult(null);
    try {
      const data = await api.checkProhibited(checkText);
      setCheckResult(data);
    } catch (err) {
      setCheckResult({ has_prohibited: false, raw: err.message });
    } finally {
      setCheckLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">AI 文案生成</h1>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Generator */}
        <div className="ai-section">
          <h3>生成文案</h3>
          <form onSubmit={handleGenerate}>
            <div className="form-group">
              <label>主题 / 话题</label>
              <textarea
                rows={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="输入要生成文案的主题..."
                required
              />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label>风格</label>
                <select value={style} onChange={(e) => setStyle(e.target.value)}>
                  <option value="friendly">亲切友好</option>
                  <option value="professional">专业严谨</option>
                  <option value="humorous">幽默风趣</option>
                  <option value="emotional">情感共鸣</option>
                  <option value="persuasive">说服引导</option>
                </select>
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label>长度</label>
                <select value={length} onChange={(e) => setLength(e.target.value)}>
                  <option value="short">短 (50-100字)</option>
                  <option value="medium">中 (200-300字)</option>
                  <option value="long">长 (500-800字)</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "生成中..." : "生成文案"}
            </button>
          </form>
          {error && <div style={{ color: "#ff4d4f", marginTop: 12 }}>错误: {error}</div>}
          {result && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
                <h4 style={{ margin: 0 }}>生成结果</h4>
                <button className="btn btn-secondary" onClick={handleCopy}>
                  {copySuccess ? "已复制!" : "复制"}
                </button>
              </div>
              <div className="ai-output">{result}</div>
            </div>
          )}
        </div>

        {/* Prohibited Word Checker */}
        <div className="ai-section">
          <h3>违禁词检测</h3>
          <form onSubmit={handleCheck}>
            <div className="form-group">
              <label>待检测文案</label>
              <textarea
                rows={5}
                value={checkText}
                onChange={(e) => setCheckText(e.target.value)}
                placeholder="粘贴需要检测的文案..."
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={checkLoading}>
              {checkLoading ? "检测中..." : "检测违禁词"}
            </button>
          </form>
          {checkResult && (
            <div style={{ marginTop: 16 }}>
              <div style={{
                padding: "12px 16px",
                borderRadius: 8,
                background: checkResult.has_prohibited ? "#fff2f0" : "#f6ffed",
                color: checkResult.has_prohibited ? "#ff4d4f" : "#52c41a",
                fontWeight: 600,
                marginBottom: 8,
              }}>
                {checkResult.has_prohibited ? "⚠ 检测到违禁词" : "✓ 未检测到违禁词"}
              </div>
              {checkResult.prohibited_words && checkResult.prohibited_words.length > 0 && (
                <div style={{ marginBottom: 8 }}>
                  <strong>违禁词：</strong>
                  {checkResult.prohibited_words.map((w, i) => (
                    <span key={i} style={{ color: "#ff4d4f", marginRight: 8 }}>{w}</span>
                  ))}
                </div>
              )}
              {checkResult.suggestions && (
                <div>
                  <strong>修改建议：</strong>
                  <p style={{ fontSize: 13, marginTop: 4 }}>{checkResult.suggestions}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
