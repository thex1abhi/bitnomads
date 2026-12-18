import { serverUrl } from "../App";
import axios from "axios"

const SESSION_KEY = 'token';

const readSession = () => {
    try {
        return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
        return null;
    }
};

export const getUser = () => readSession()?.user ?? null;
export const getToken = () => readSession()?.token ?? null;

async function post(path, body) {
    const token = readSession()?.token;
    const res = await fetch(serverUrl + path, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body && JSON.stringify(body),
    });

    let data = {};
    try {
        data = await res.json();
    } catch {
        /* response had no JSON body */
    }
    if (!res.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
    return data;
}

function saveSession(data) {
    const user = data.user ?? (data.email ? { name: data.name, email: data.email } : null);
    if (!user) return;
    localStorage.setItem(SESSION_KEY, JSON.stringify({ user, token: data.token }));
}

export async function register({ name, email, password }) {
    const res = await axios.post(serverUrl + "/api/auth/register", { name, email, password }, {
        withCredentials: true,
    });
    const data = res.data;
    saveSession(data);
}

export async function login({ email, password }) {
    const res = await axios.post(serverUrl + "/api/auth/login", { email, password }, {
        withCredentials: true,
    });
    const data = res.data;
    saveSession(data);
}

export async function logout() {
    try {
        await axios.post(serverUrl + "/api/auth/logout", {}, {
            withCredentials: true,
            headers: getToken() ? { Authorization: `Bearer ${getToken()}` } : {},
        });
    } finally {
        localStorage.removeItem(SESSION_KEY);
    }
}
