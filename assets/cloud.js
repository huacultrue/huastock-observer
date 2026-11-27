const config = () => window.HUASTOCK_CONFIG || {};

export class DataService {
  constructor() {
    this.url = String(config().supabaseUrl || "").replace(/\/$/, "");
    this.key = config().supabaseAnonKey || "";
    this.sessionKey = "huastock_admin_session";
  }

  get isCloudEnabled() {
    return Boolean(this.url && this.key);
  }

  get session() {
    try {
      return JSON.parse(sessionStorage.getItem(this.sessionKey) || "null");
    } catch {
      return null;
    }
  }

  get accessToken() {
    return this.session?.access_token || this.key;
  }

  request(path, options = {}) {
    if (!this.isCloudEnabled) {
      return Promise.reject(new Error("未配置 Supabase 云服务"));
    }
    return fetch(`${this.url}${path}`, {
      ...options,
      headers: {
        apikey: this.key,
        Authorization: `Bearer ${options.token || this.key}`,
        "Content-Type": "application/json",
        ...options.headers
      }
    }).then(async (response) => {
      const text = await response.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }
      if (!response.ok) {
        const message = data?.msg || data?.message || data?.error_description || `请求失败（${response.status}）`;
        throw new Error(message);
      }
      return data;
    });
  }

  async signIn(email, password) {
    const data = await this.request("/auth/v1/token?grant_type=password", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    sessionStorage.setItem(this.sessionKey, JSON.stringify(data));
    return data;
  }

  signOut() {
    sessionStorage.removeItem(this.sessionKey);
  }

  async listVideos() {
    if (!this.isCloudEnabled) return [];
    return this.request("/rest/v1/videos?select=*&status=eq.published&order=published_at.desc");
  }

  async uploadVideo(file) {
    if (!this.session?.access_token) throw new Error("请先登录管理员账户");
    const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const path = `/storage/v1/object/video-clips/${safeName}`;
    await fetch(`${this.url}${path}`, {
      method: "POST",
      headers: {
        apikey: this.key,
        Authorization: `Bearer ${this.session.access_token}`,
        "Content-Type": file.type || "video/webm",
        "x-upsert": "false"
      },
      body: file
    }).then(async (response) => {
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "视频上传失败");
      }
    });
    return `${this.url}/storage/v1/object/public/video-clips/${safeName}`;
  }

  async createVideo(video) {
    if (!this.session?.access_token) throw new Error("管理员登录已失效");
    return this.request("/rest/v1/videos", {
      method: "POST",
      token: this.session.access_token,
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        title: video.title,
        summary: video.summary,
        keyword: video.keyword,
        video_url: video.video_url,
        cover: video.cover || "strategy",
        duration: Number(video.duration || 0),
        status: "published",
        published_at: new Date().toISOString()
      })
    });
  }

  async submitQuestion(payload) {
    if (!this.isCloudEnabled) {
      const items = JSON.parse(localStorage.getItem("huastock_local_questions") || "[]");
      items.unshift({
        ...payload,
        id: `local-${Date.now()}`,
        created_at: new Date().toISOString(),
        is_visible: true,
        answer: ""
      });
      localStorage.setItem("huastock_local_questions", JSON.stringify(items.slice(0, 30)));
      return { local: true };
    }
    return this.request("/rest/v1/questions", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        name: payload.name,
        contact: payload.contact,
        question: payload.question,
        article_slug: payload.article_slug || null
      })
    });
  }

  async listQuestions() {
    if (!this.isCloudEnabled) {
      try {
        return JSON.parse(localStorage.getItem("huastock_local_questions") || "[]");
      } catch {
        return [];
      }
    }
    return this.request(
      "/rest/v1/public_questions?select=id,name,question,article_slug,answer,created_at&order=created_at.desc&limit=30"
    );
  }

  async submitContact(payload) {
    if (!this.isCloudEnabled) {
      const items = JSON.parse(localStorage.getItem("huastock_local_contacts") || "[]");
      items.unshift({ ...payload, id: `local-${Date.now()}`, created_at: new Date().toISOString() });
      localStorage.setItem("huastock_local_contacts", JSON.stringify(items.slice(0, 20)));
      return { local: true };
    }
    return this.request("/rest/v1/contact_messages", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify(payload)
    });
  }
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function safeUrl(value) {
  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol)) return url.href;
  } catch {
    return "";
  }
  return "";
}

