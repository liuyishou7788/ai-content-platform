"use client";

import { useEffect, useState } from "react";
import api from "../../../lib/api";

export default function ChannelTasksPage() {
  const [channels, setChannels] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showChannelModal, setShowChannelModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [channelForm, setChannelForm] = useState({
    name: "", platform: "", member_count: 0, description: "",
  });
  const [taskForm, setTaskForm] = useState({
    name: "", type: "content", status: "pending", channel_id: "", description: "",
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([api.listChannels(), api.listTasks()])
      .then(([ch, tk]) => { setChannels(ch); setTasks(tk); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const handleCreateChannel = async (e) => {
    e.preventDefault();
    try {
      await api.createChannel(channelForm);
      setShowChannelModal(false);
      setChannelForm({ name: "", platform: "", member_count: 0, description: "" });
      loadData();
    } catch (err) { setError(err.message); }
  };

  const handleDeleteChannel = async (id) => {
    if (!confirm("确定删除渠道？")) return;
    try {
      await api.deleteChannel(id);
      loadData();
    } catch (err) { setError(err.message); }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.createTask({ ...taskForm, channel_id: taskForm.channel_id ? parseInt(taskForm.channel_id) : null });
      setShowTaskModal(false);
      setTaskForm({ name: "", type: "content", status: "pending", channel_id: "", description: "" });
      loadData();
    } catch (err) { setError(err.message); }
  };

  const handleDeleteTask = async (id) => {
    if (!confirm("确定删除任务？")) return;
    try {
      await api.deleteTask(id);
      loadData();
    } catch (err) { setError(err.message); }
  };

  const getChannelName = (id) => {
    const ch = channels.find((c) => c.id === id);
    return ch ? ch.name : "-";
  };

  if (loading) return <div className="loading">加载中...</div>;

  return (
    <div>
      {/* Channels Section */}
      <div className="page-header">
        <h1 className="page-title">渠道管理</h1>
        <button className="btn btn-primary" onClick={() => setShowChannelModal(true)}>+ 新建渠道</button>
      </div>

      {error && <div style={{ color: "#ff4d4f", marginBottom: 16 }}>错误: {error}</div>}

      {channels.length > 0 ? (
        <table className="data-table" style={{ marginBottom: 40 }}>
          <thead>
            <tr>
              <th>名称</th>
              <th>平台</th>
              <th>粉丝数</th>
              <th>描述</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {channels.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.platform || "-"}</td>
                <td>{c.member_count?.toLocaleString()}</td>
                <td>{c.description?.slice(0, 40) || "-"}</td>
                <td><span className={`status-badge status-${c.status}`}>{c.status}</span></td>
                <td>
                  <div className="actions">
                    <button className="btn btn-danger" onClick={() => handleDeleteChannel(c.id)}>删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state"><p>暂无渠道</p></div>
      )}

      {/* Tasks Section */}
      <div className="page-header">
        <h1 className="page-title" style={{ fontSize: 20 }}>任务管理</h1>
        <button className="btn btn-primary" onClick={() => setShowTaskModal(true)}>+ 新建任务</button>
      </div>

      {tasks.length > 0 ? (
        <table className="data-table">
          <thead>
            <tr>
              <th>任务名称</th>
              <th>类型</th>
              <th>关联渠道</th>
              <th>状态</th>
              <th>截止日期</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id}>
                <td>{t.name}</td>
                <td>{t.type}</td>
                <td>{getChannelName(t.channel_id)}</td>
                <td><span className={`status-badge status-${t.status}`}>{t.status}</span></td>
                <td>{t.due_date || "-"}</td>
                <td>
                  <div className="actions">
                    <button className="btn btn-danger" onClick={() => handleDeleteTask(t.id)}>删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state"><p>暂无任务</p></div>
      )}

      {/* Channel Modal */}
      {showChannelModal && (
        <div className="modal-overlay" onClick={() => setShowChannelModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>新建渠道</h2>
            <form onSubmit={handleCreateChannel}>
              <div className="form-group">
                <label>名称</label>
                <input value={channelForm.name} onChange={(e) => setChannelForm({ ...channelForm, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>平台</label>
                <input value={channelForm.platform} onChange={(e) => setChannelForm({ ...channelForm, platform: e.target.value })} />
              </div>
              <div className="form-group">
                <label>粉丝数</label>
                <input type="number" value={channelForm.member_count} onChange={(e) => setChannelForm({ ...channelForm, member_count: parseInt(e.target.value) || 0 })} />
              </div>
              <div className="form-group">
                <label>描述</label>
                <textarea rows={2} value={channelForm.description} onChange={(e) => setChannelForm({ ...channelForm, description: e.target.value })} />
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowChannelModal(false)}>取消</button>
                <button type="submit" className="btn btn-primary">创建</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Modal */}
      {showTaskModal && (
        <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>新建任务</h2>
            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label>任务名称</label>
                <input value={taskForm.name} onChange={(e) => setTaskForm({ ...taskForm, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>类型</label>
                <select value={taskForm.type} onChange={(e) => setTaskForm({ ...taskForm, type: e.target.value })}>
                  <option value="content">内容创作</option>
                  <option value="publish">发布</option>
                  <option value="review">审核</option>
                </select>
              </div>
              <div className="form-group">
                <label>关联渠道</label>
                <select value={taskForm.channel_id} onChange={(e) => setTaskForm({ ...taskForm, channel_id: e.target.value })}>
                  <option value="">无</option>
                  {channels.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>截止日期</label>
                <input type="date" value={taskForm.due_date} onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })} />
              </div>
              <div className="form-group">
                <label>描述</label>
                <textarea rows={2} value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowTaskModal(false)}>取消</button>
                <button type="submit" className="btn btn-primary">创建</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
