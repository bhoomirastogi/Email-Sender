const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";


async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || "Request failed");
  return data;
}

export async function signup(payload) {
  const res = await fetch(`${API_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handle(res);
}

export async function login(payload) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handle(res);
}

export async function sendEmail(payload, token) {
  const res = await fetch(`${API_URL}/email/send`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handle(res);
}

export async function uploadConsumers(file, token, organizationName) {
  const fd = new FormData();
  fd.append("file", file);
  if (organizationName) fd.append("organizationName", organizationName);

  const res = await fetch(`${API_URL}/bulk/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: fd,
  });
  return handle(res);
}

export async function getTemplates(token) {
  const res = await fetch(`${API_URL}/templates`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handle(res);
}

export async function createTemplate(payload, token) {
  const res = await fetch(`${API_URL}/templates`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handle(res);
}

export async function sendCampaign(payload, token) {
  const res = await fetch(`${API_URL}/campaigns/send`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handle(res);
}
