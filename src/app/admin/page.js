"use client";

import { useEffect, useState } from "react";
import api from "../../lib/api";

const SECTIONS = [
  { key: "users", label: "用户管理", endpoint: "users", api: api, methods: ["list", "create", "delete"] },
  { key: "personas", label: "人设档案", endpoint: "personas", api: api, methods: ["list", "create", "delete"] },
  { key: "products", label: "产品档案", endpoint: "products", api: api, methods: ["list", "create", "delete"] },
  { key: "enterprises", label: "企业立项", endpoint: "enterprises", api: api, methods: ["list", "create", "delete"] },
  { key: "videos", label: "视频管理", endpoint: "videos", api: api, methods: ["list", "create", "delete"] },
  { key: "channels", label: "渠道管理", endpoint: "channels", api: api, methods: ["list", "create", "delete"] },
  { key: "tasks", label: "任务管理", endpoint: "tasks", api: api, methods: ["list", "create", "delete"] },
];

// Field definitions per section
const FIELD_DEFS = {
  users: [
    { key: "name", label: "姓名", type: "text" },
    { key: "email", label: "邮箱", type: "text" },
    { key: "role", label: "角色", type: "select", options: ["user", "admin", "editor"] },
  ],
  personas: [
    { key: "name", label: "名称", type: "text" },
    { key: "category", label: "类别", type: "text" },
    { key: "description", label: "描述", type: "textarea" },
    { key: "tags", label: "标签", type: "text", hint: "逗号分隔" },
  ],
  products: [
    { key: "name", label: "名称", type: "text" },
    { key: "category", label: "类别", type: "text" },
    { key: "description", label: "描述", type: "textarea" },
    { key: "highlights", label: "卖点", type: "text", hint: "逗号分隔" },
    { key: "tags", label: "标签", type: "text", hint: "逗号分隔" },
  ],
  enterprises: [
    { key: "name", label: "名称", type: "text" },
    { key: "industry", label: "行业", type: "text" },
    { key: "target_market", label: "目标市场", type: "text" },
    { key: "market_position", label: "市场定位", type: "text" },
    { key: "business_model", label: "商业模式", type: "text" },
    { key: "status", label: "状态", type: "select", options: ["active", "inactive", "archived"] },
  ],
  videos: [
    { key: "title", label: "标题", type: "text" },
    { key: "type", label: "类型", type: "select", options: ["short", "long", "live"] },
    { key: "duration", label: "时长(秒)", type: "number" },
    { key: "status", label: "状态", type: "select", options: ["draft", "published", "archived"] },
    { key: "platform", label: "平台", type: "text" },
    { key: "description", label: "描述", type: "textarea" },
  ],
  channels: [
    { key: "name", label: "名称", type: "text" },
    { key: "platform", label: "平台", type: "text" },
    { key: "member_count", label: "粉丝数", type: "number" },
    { key: "description", label: "描述", type: "textarea" },
    { key: "status", label: "状态", type: "select", options: ["active", "inactive"] },
  ],
  tasks: [
    { key: "name", label: "任务名称", type: "text" },
    { key: "type", label: "类型", type: "select", options: ["content", "publish", "review"] },
    { key: "status", label: "状态", type: "select", options: ["pending", "in_progress", "completed"] },
    { key: "channel_id", label: "渠道ID", type: "number" },
    { key: "description", label: "描述", type: "textarea" },
    { key: "due_date", label: "截止日期", type: "date" },
  ],
};

// API method mapping
const API_METHODS = {
  users: {
    list: () => api.listUsers(),
    create: (d) => api.createUser(d),
    delete: (id) => api.deleteUser(id),
  },
  personas: {
    list: () => api.listPersonas(),
    create: (d) => api.createPersona(d),
    delete: (id) => api.deletePersona(id),
  },
  products: {
    list: () => api.listProducts(),
    create: (d) => api.createProduct(d),
    delete: (id) => api.deleteProduct(id),
  },
  enterprises: {
    list: () => api.listEnterprises(),
    create: (d) => api.createEnterprise(d),
    delete: (id) => api.deleteEnterprise(id),
  },
  videos: {
    list: () => api.listVideos(),
    create: (d) => api.createVideo(d),
    delete: (id) => api.deleteVideo(id),
  },
  channels: {
    list: () => api.listChannels(),
    create: (d) => api.createChannel(d),
    delete: (id) => api.deleteChannel(id),
  },
  tasks: {
    list: () => api.listTasks(),
    create: (d) => api.createTask(d),
    delete: (id) => api.deleteTask(id),
  },
};

// Simple field value extraction
const getFieldValue = (item, key) => {
  if (key === "tags" || key === "highlights") {
    const val = item[key];
    return Array.isArray(val) ? val.join(", ") : val || "";
  }
  return item[key] ?? "";
};

export default function AdminPage() {
  const [activeSection, setActiveSection] = useState("users");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fields = FIELD_DEFS[activeSection] || [];
  const methods = API_METHODS[activeSection] || {};

  const loadData = () => {
    setLoading(true);
    setError(null);
    methods.list?.()
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, [activeSection]);

  // Build form initial state from fields
  const buildInitialForm = () => {
    const init = {};
    fields.forEach((f) => {
      if (f.type === "number") init[f.key] = 0;
      else if (f.type === "select") init[f.key] = f.options?.[0] || "";
      else init[f.key] = "";
    });
    return init;
  };

  const handleOpenModal = () => {
    setForm(buildInitialForm());
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      // Transform comma-separated fields
      const data = { ...form };
      fields.forEach((f) => {
        if (f.hint === "逗号分隔" && typeof data[f.key] === "string") {
          data[f.key] = data[f.key].split(",").map((s) => s.trim()).filter(Boolean);
        }
        if (f.type === "number") {
          data[f.key] = parseInt(data[f.key]) || 0;
        }
      });
      await methods.create(data);
      setShowModal(false);
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("确定删除此记录？")) return;
    try {
      await methods.delete(id);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <h1 className="page-title">管理后台</h1>
          <span style={{
            padding: "4px 12px",
            background: "#fff2f0",
            color: "#ff4d4f",
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 600,
            border: "1px solid #ffccc7",
          }}>后台</span>
        </div>
      </div>

      {/* Section Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 24, flexWrap: "wrap" }}>
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            onClick={() => setActiveSection(s.key)}
            className={`btn ${activeSection === s.key ? "btn-primary" : "btn-secondary"}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <span style={{ fontSize: 13, color: "#888" }}>
          共 {items.length} 条记录
        </span>
        <button className="btn btn-primary" onClick={handleOpenModal}>+ 新建</button>
      </div>

      {error && <div style={{ color: "#ff4d4f", marginBottom: 12, fontSize: 13 }}>错误: {error}</div>}

      {loading ? (
        <div className="loading">加载中...</div>
      ) : items.length > 0 ? (
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                {fields.map((f) => (
                  <th key={f.key}>{f.label}</th>
                ))}
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  {fields.map((f) => (
                    <td key={f.key}>
                      {f.key === "tags" || f.key === "highlights" ? (
                        (() => {
                          const val = getFieldValue(item, f.key);
                          if (Array.isArray(val)) {
                            return val.map((t) => <span key={t} className="tag">{t}</span>);
                          }
                          return val || "-";
                        })()
                      ) : (
                        f.key === "status" ? (
                          <span className={`status-badge status-${item[f.key] || "draft"}`}>
                            {item[f.key]}
                          </span>
                        ) : (
                          <span style={{ maxWidth: 200, display: "inline-block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {getFieldValue(item, f.key) || "-"}
                          </span>
                        )
                      )}
                    </td>
                  ))}
                  <td>
                    <div className="actions">
                      <button className="btn btn-danger" onClick={() => handleDelete(item.id)}>删除</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state"><p>暂无数据</p></div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ width: 600 }}>
            <h2>新建 {SECTIONS.find((s) => s.key === activeSection)?.label}</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {fields.map((f) => (
                  <div
                    key={f.key}
                    className="form-group"
                    style={{ gridColumn: f.type === "textarea" ? "1 / -1" : undefined }}
                  >
                    <label>{f.label} {f.hint && <span style={{ color: "#aaa", fontWeight: "normal" }}>({f.hint})</span>}</label>
                    {f.type === "select" ? (
                      <select
                        value={form[f.key] || ""}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                        required
                      >
                        {(f.options || []).map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : f.type === "textarea" ? (
                      <textarea
                        rows={3}
                        value={form[f.key] || ""}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      />
                    ) : f.type === "number" ? (
                      <input
                        type="number"
                        value={form[f.key] || ""}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      />
                    ) : f.type === "date" ? (
                      <input
                        type="date"
                        value={form[f.key] || ""}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                      />
                    ) : (
                      <input
                        type="text"
                        value={form[f.key] || ""}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                        required={f.key !== "description"}
                      />
                    )}
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>取消</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "创建中..." : "创建"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
