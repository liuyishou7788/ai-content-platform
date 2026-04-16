const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

class ApiClient {
  constructor(baseUrl = API_BASE) {
    this.baseUrl = baseUrl;
  }

  async request(path, options = {}) {
    const url = `${this.baseUrl}${path}`;
    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    if (config.body && typeof config.body === "object") {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: response.statusText }));
        throw new Error(error.detail || `HTTP ${response.status}`);
      }
      return await response.json();
    } catch (err) {
      console.error(`API Error [${path}]:`, err.message);
      throw err;
    }
  }

  get(path, params) {
    let query = "";
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") searchParams.set(k, v);
      });
      const qs = searchParams.toString();
      query = qs ? `?${qs}` : "";
    }
    return this.request(`${path}${query}`);
  }

  post(path, data) {
    return this.request(path, { method: "POST", body: data });
  }

  put(path, data) {
    return this.request(path, { method: "PUT", body: data });
  }

  delete(path) {
    return this.request(path, { method: "DELETE" });
  }

  // ─── Dashboard ────────────────────────────────────────────────────────────────
  getDashboard() {
    return this.get("/api/dashboard");
  }

  // ─── Auth ────────────────────────────────────────────────────────────────────
  getMe() {
    return this.get("/api/auth/me");
  }
  login(email) {
    return this.post("/api/auth/login", { email });
  }
  listUsers() {
    return this.get("/api/auth/users");
  }
  createUser(data) {
    return this.post("/api/auth/users", data);
  }
  updateUser(id, data) {
    return this.put(`/api/auth/users/${id}`, data);
  }
  deleteUser(id) {
    return this.delete(`/api/auth/users/${id}`);
  }

  // ─── Positioning ───────────────────────────────────────────────────────────────
  // Personas
  listPersonas(params) {
    return this.get("/api/positioning/personas", params);
  }
  createPersona(data) {
    return this.post("/api/positioning/personas", data);
  }
  getPersona(id) {
    return this.get(`/api/positioning/personas/${id}`);
  }
  updatePersona(id, data) {
    return this.put(`/api/positioning/personas/${id}`, data);
  }
  deletePersona(id) {
    return this.delete(`/api/positioning/personas/${id}`);
  }
  aiBuildPersona(productInfo, targetAudience) {
    return this.post("/api/positioning/personas/ai-build", {
      product_info: productInfo,
      target_audience: targetAudience,
    });
  }

  // Products
  listProducts(params) {
    return this.get("/api/positioning/products", params);
  }
  createProduct(data) {
    return this.post("/api/positioning/products", data);
  }
  getProduct(id) {
    return this.get(`/api/positioning/products/${id}`);
  }
  updateProduct(id, data) {
    return this.put(`/api/positioning/products/${id}`, data);
  }
  deleteProduct(id) {
    return this.delete(`/api/positioning/products/${id}`);
  }
  aiExtractHighlights(description) {
    return this.post("/api/positioning/products/ai-extract-highlights", {
      product_description: description,
    });
  }

  // Enterprises
  listEnterprises(params) {
    return this.get("/api/positioning/enterprises", params);
  }
  createEnterprise(data) {
    return this.post("/api/positioning/enterprises", data);
  }
  getEnterprise(id) {
    return this.get(`/api/positioning/enterprises/${id}`);
  }
  updateEnterprise(id, data) {
    return this.put(`/api/positioning/enterprises/${id}`, data);
  }
  deleteEnterprise(id) {
    return this.delete(`/api/positioning/enterprises/${id}`);
  }
  aiAnalyzeEnterprise(info) {
    return this.post("/api/positioning/enterprises/ai-analyze", {
      enterprise_info: info,
    });
  }

  // ─── Videos ───────────────────────────────────────────────────────────────────
  listVideos(params) {
    return this.get("/api/videos", params);
  }
  createVideo(data) {
    return this.post("/api/videos", data);
  }
  getVideo(id) {
    return this.get(`/api/videos/${id}`);
  }
  updateVideo(id, data) {
    return this.put(`/api/videos/${id}`, data);
  }
  deleteVideo(id) {
    return this.delete(`/api/videos/${id}`);
  }

  // ─── Assets ───────────────────────────────────────────────────────────────────
  listAssets(params) {
    return this.get("/api/assets", params);
  }
  createAsset(data) {
    return this.post("/api/assets", data);
  }
  uploadAsset(file) {
    const formData = new FormData();
    formData.append("file", file);
    return fetch(`${this.baseUrl}/api/assets/upload`, {
      method: "POST",
      body: formData,
    }).then((r) => {
      if (!r.ok) throw new Error(`Upload failed: ${r.status}`);
      return r.json();
    });
  }
  deleteAsset(id) {
    return this.delete(`/api/assets/${id}`);
  }

  // ─── Channels ─────────────────────────────────────────────────────────────────
  listChannels(params) {
    return this.get("/api/channels", params);
  }
  createChannel(data) {
    return this.post("/api/channels", data);
  }
  getChannel(id) {
    return this.get(`/api/channels/${id}`);
  }
  updateChannel(id, data) {
    return this.put(`/api/channels/${id}`, data);
  }
  deleteChannel(id) {
    return this.delete(`/api/channels/${id}`);
  }

  // ─── Tasks ───────────────────────────────────────────────────────────────────
  listTasks(params) {
    return this.get("/api/tasks", params);
  }
  createTask(data) {
    return this.post("/api/tasks", data);
  }
  getTask(id) {
    return this.get(`/api/tasks/${id}`);
  }
  updateTask(id, data) {
    return this.put(`/api/tasks/${id}`, data);
  }
  deleteTask(id) {
    return this.delete(`/api/tasks/${id}`);
  }

  // ─── AI Services ──────────────────────────────────────────────────────────────
  // Copywriting
  generateCopywriting(topic, style = "friendly", length = "medium") {
    return this.post("/api/copywriting/generate", { topic, style, length });
  }
  checkProhibited(text) {
    return this.post("/api/copywriting/check-prohibited", { text });
  }

  // Topics
  generateTopics(niche, count = 10, platform = "抖音") {
    return this.post("/api/topics/generate", { niche, count, platform });
  }
  getTrendingTopics() {
    return this.get("/api/topics/trending");
  }

  // Agents / General AI chat
  agentChat(message, context = "", provider = "openai", model = "") {
    return this.post("/api/agents/chat", { message, context, provider, model });
  }
  generateVideoScript(topic, duration = 60, style = "吸引人") {
    return this.post("/api/agents/video-script", { topic, duration, style });
  }

  // ─── Other ────────────────────────────────────────────────────────────────────
  getBossOverview() {
    return this.get("/api/boss/overview");
  }
  getOperationsStats() {
    return this.get("/api/operations/stats");
  }
  getPrivateDomainFans() {
    return this.get("/api/private-domain/fans");
  }
  getPrivateDomainContent() {
    return this.get("/api/private-domain/content");
  }
  getMarketingCampaigns() {
    return this.get("/api/marketing/campaigns");
  }
  getMarketingAnalytics() {
    return this.get("/api/marketing/analytics");
  }
}

// Singleton export
const api = new ApiClient();
export default api;
export { ApiClient };
