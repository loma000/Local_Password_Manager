import type { plaintext, sessions } from "../props/types";

export const BaseURL = import.meta.env.VITE_API_URL;

export const api = {
  signup: async (username: string, password: string) => {
    const res = await fetch(`${BaseURL}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (res.ok) {
      console.log("sign up successfully");
    } else throw new Error("sign in unsuccessfully");
  },
  login: async (username: string, password: string): Promise<sessions> => {
    const res = await fetch(`${BaseURL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (res.ok) {
      const data: sessions = await res.json();
      return data;
    }
    throw new Error(`login fail:${res.status}`);
  },
  logout: async (token: string) => {
    const res = await fetch(`${BaseURL}/logout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) throw new Error(`logout fail: ${res.status}`);
  },
  fetch_password: async (token: string): Promise<plaintext> => {
    const res = await fetch(`${BaseURL}/passwords`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    if (res.ok) {
      const data: plaintext = await res.json();
      return data;
    }
    throw new Error(`fetch password error : ${res.status}`);
  },
  store_password: async (
    token: string,
    site: string,
    username: string,
    password: string,
  ) => {
    const res = await fetch(`${BaseURL}/password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ site, username, password }),
    });
    if (!res.ok) throw new Error(`store password fail: ${res.status}`);
  },
  delete_password: async (token: string, entry_id: number) => {
    const res = await fetch(`${BaseURL}/password`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ entry_id  }),
    });
    if (!res.ok) throw new Error(`delete password fail: ${res.status}`);
  },
  update_password: async (
    token: string,
    entry_id: number,
    new_site: string,
    new_username: string,
    new_password: string,
  ) => {
    const res = await fetch(`${BaseURL}/password`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ entry_id, new_site, new_username, new_password }),
    });
    if (!res.ok) throw new Error(`update password fail: ${res.status}`);
  },
};
