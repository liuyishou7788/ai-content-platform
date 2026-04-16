"use client";

import { useEffect, useState } from "react";
import api from "../../lib/api";

export default function AssetsPage() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState("");
  const [uploading, setUploading] = useState(false);

  const loadAssets = (type) => {
    setLoading(true);
    const params = type ? { type } : {};
    api.listAssets(params)
      .then(setAssets)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadAssets(filterType); }, [filterType]);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      await api.uploadAsset(file);
      loadAssets(filterType);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("确定删除此资产？")) return;
    try {
      await api.deleteAsset(id);
      loadAssets(filterType);
    } catch (err) {
      setError(err.message);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return "-";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">资产管理</h1>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #ddd", borderRadius: 6 }}
          >
            <option value="">全部类型</option>
            <option value="image">图片</option>
            <option value="video">视频</option>
            <option value="audio">音频</option>
            <option value="document">文档</option>
          </select>
          <label className="btn btn-primary" style={{ cursor: "pointer" }}>
            {uploading ? "上传中..." : "+ 上传文件"}
            <input type="file" style={{ display: "none" }} onChange={handleUpload} disabled={uploading} />
          </label>
        </div>
      </div>

      {error && <div style={{ color: "#ff4d4f", marginBottom: 16 }}>错误: {error}</div>}

      {loading ? (
        <div className="loading">加载中...</div>
      ) : assets.length > 0 ? (
        <table className="data-table">
          <thead>
            <tr>
              <th>名称</th>
              <th>类型</th>
              <th>大小</th>
              <th>MIME</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td>
                <td><span className="tag">{a.type}</span></td>
                <td>{formatSize(a.size)}</td>
                <td style={{ fontSize: 12, color: "#888" }}>{a.mime_type || "-"}</td>
                <td>
                  <div className="actions">
                    {a.url && <a href={a.url} target="_blank" rel="noopener" className="btn btn-secondary">查看</a>}
                    <button className="btn btn-danger" onClick={() => handleDelete(a.id)}>删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state"><p>暂无资产，上传文件开始</p></div>
      )}
    </div>
  );
}
