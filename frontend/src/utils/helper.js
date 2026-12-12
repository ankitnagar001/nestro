import axios from "axios";

const isBrowser = typeof window !== "undefined";

const rawServerUrl = process.env.BACKEND_URL
  ? `${process.env.BACKEND_URL.replace(/\/$/, "")}/api`
  : process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:5000/api";

const serverBaseUrl = rawServerUrl.trim().replace(/\/$/, "");

const client = axios.create({
  baseURL: isBrowser ? "/api" : serverBaseUrl,
  timeout: 60000,
  withCredentials: true,
  proxy: false,
});

export default client;
