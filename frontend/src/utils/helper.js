import axios from "axios";

const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BASE_URL,
    timeout: 60000,
    withCredentials: true,
    proxy: false,
});

export default client
