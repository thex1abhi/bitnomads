
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiFileText,
  FiImage,
  FiMessageCircle,
  FiPaperclip,
  FiSend,
  FiTrash2,
  FiUser,
} from "react-icons/fi";
import { serverUrl } from "../App";
import { getToken, getUser } from "../features/auth";

const modes = [
  { id: "chat", label: "Chat", icon: FiMessageCircle },
  { id: "image", label: "Image", icon: FiImage },
  { id: "pdf", label: "Resume PDF", icon: FiFileText },
];

function formatInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={index} className="rounded bg-black/5 px-1 py-0.5 text-[0.9em]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function MarkdownText({ text }) {
  if (typeof text !== "string") return <>{String(text ?? "")}</>;

  const lines = text.split("\n");
  const elements = [];
  let listItems = [];

  const flushList = () => {
    if (!listItems.length) return;
    elements.push(
      <ul key={`list-${elements.length}`} className="mb-3 list-disc space-y-1 pl-5">
        {listItems.map((item, index) => (
          <li key={index}>{formatInline(item)}</li>
        ))}
      </ul>,
    );
    listItems = [];
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      return;
    }

    const heading = trimmed.match(/^#{1,3}\s+(.*)$/);
    if (heading) {
      flushList();
      elements.push(
        <h3 key={`heading-${index}`} className="mb-2 mt-3 font-display text-base font-bold">
          {formatInline(heading[1])}
        </h3>,
      );
      return;
    }

    const bullet = trimmed.match(/^[-*]\s+(.*)$/);
    if (bullet) {
      listItems.push(bullet[1]);
      return;
    }

    const numbered = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numbered) {
      flushList();
      elements.push(
        <p key={`number-${index}`} className="mb-1">
          <b>{numbered[1]}.</b> {formatInline(numbered[2])}
        </p>,
      );
      return;
    }

    flushList();
    elements.push(
      <p key={`paragraph-${index}`} className="mb-2 leading-7">
        {formatInline(trimmed)}
      </p>,
    );
  });
  flushList();

  return <div className="text-sm text-ink">{elements}</div>;
}

export default function ChatArea() {
  const [mode, setMode] = useState("chat");
  const [prompt, setPrompt] = useState("");
  const [file, setFile] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm your AI Career Guide, Feel free to ask anything ",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const fileRef = useRef(null);
  const messagesRef = useRef(null);
  const user = getUser();

  useEffect(() => {
    messagesRef.current?.scrollTo({
      top: messagesRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);


  const openConversation = async (id) => {
    const token = getToken();
    if (!token || !id) return;

    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${serverUrl}/api/agents/conversations/${id}`, {
        credentials: "include",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load conversation.");

      setConversationId(id);
      setMessages(data.messages?.length
        ? data.messages.map(({ role, content }) => ({ role, content }))
        : [{ role: "assistant", content: "No messages in this chat yet." }]);
    } catch (historyError) {
      setError(historyError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    const loadConversations = async () => {
      try {
        const response = await fetch(`${serverUrl}/api/agents/conversations`, {
          credentials: "include",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load chat history.");

        setConversations(data.conversations || []);
        if (data.conversations?.length) {
          await openConversation(data.conversations[0].conversationId);
        }
      } catch (historyError) {
        setError(historyError.message);
      }
    };

    loadConversations();
  }, []);


  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setFile(null);
  };

  const clearChat = async () => {
    const token = getToken();
    if (token && conversationId) {
      try {
        await fetch(`${serverUrl}/api/agents/conversations/${conversationId}`, {
          method: "DELETE",
          credentials: "include",
          headers: { Authorization: `Bearer ${token}` },
        });
        setConversations((current) =>
          current.filter((conversation) => conversation.conversationId !== conversationId),
        );
      } catch {
        setError("Unable to delete the saved conversation.");
      }
    }
    setMessages([
      {
        role: "assistant",
        content: "Chat cleared. What would you like to explore?",
      },
    ]);
    setPrompt("");
    setFile(null);
    setConversationId(null);
  };

  const sendMessage = async () => {
    const text = prompt.trim();
    if (mode !== "chat" && !file) {
      setError(mode === "pdf" ? "Please upload a resume PDF." : "Please upload an image.");
      return;
    }
    if (mode === "chat" && !text) {
      setError("Type a message first.");
      return;
    }
    if (mode === "pdf" && !text) {
      setError("Add a question or request for the resume.");
      return;
    }

    setError("");
    setLoading(true);
    setMessages((current) => [
      ...current,
      {
        role: "user",
        content:
          mode === "chat"
            ? text
            : `${text || (mode === "image" ? "Analyze this image" : "Analyze this resume")}\n\nAttachment: ${file.name}`,
      },
    ]);
    setPrompt("");

    try {
      const token = getToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      let response;

      if (mode === "chat") {
        response = await fetch(`${serverUrl}/api/agents/chat`, {
          method: "POST",
          credentials: "include",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: text, conversationId }),
        });
      } else {
        const form = new FormData();
        form.append("file", file);
        form.append("prompt", text || "Analyze this image");
        response = await fetch(`${serverUrl}/api/agents/${mode}`, {
          method: "POST",
          credentials: "include",
          headers,
          body: form,
        });
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || data.error || "Unable to generate a response.");
      }

      if (data.conversationId) setConversationId(data.conversationId);
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.answer || "No response was returned." },
      ]);
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventEvent?.();
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <main className="mx-auto flex h-[calc(100dvh-65px)] max-w-7xl flex-col overflow-hidden px-4 py-5 sm:px-10 lg:px-12">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Assistant </h1>
        </div>
        <button
          type="button"
          onClick={clearChat}
          className="flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold hover:bg-paper"
        >
          <FiTrash2 />
          <span className="hidden sm:inline">Clear</span>
        </button>
      </div>

      <section className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-2xl border border-line bg-white lg:grid-cols-[240px_minmax(0,1fr)] lg:grid-rows-1">
        <aside className="border-b border-line p-3 lg:border-b-0 lg:border-r">
          <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
            {modes.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => changeMode(id)}
                className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition lg:justify-start ${mode === id
                  ? "bg-accent text-white"
                  : "border border-transparent text-muted hover:border-line hover:bg-paper"
                  }`}
              >
                <Icon className="shrink-0" />
                {label}
              </button>
            ))}
          </div>

          {conversations.length > 0 && (
            <div className="mt-3 hidden border-t border-line pt-3 lg:block">
              <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wide text-muted">
                Chat history
              </p>
              <div className="max-h-72 space-y-1 overflow-y-auto">
                {conversations.map((conversation) => (
                  <button
                    key={conversation.conversationId}
                    type="button"
                    onClick={() => openConversation(conversation.conversationId)}
                    className={`w-full truncate rounded-lg px-3 py-2 text-left text-sm ${conversationId === conversation.conversationId
                      ? "bg-accent/10 font-semibold text-accent"
                      : "text-muted hover:bg-paper"
                      }`}
                    title={conversation.title}
                  >
                    {conversation.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className=" hidden border-t mt-60 border-line pt-3 lg:block">
            {user ? (
              <div className="flex items-center gap-2 text-sm text-muted">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-have text-white">
                  {user.name?.charAt(0).toUpperCase() || <FiUser />}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{user.name}</p>
                  <p className="text-xs">Chat history is saved</p>
                </div>
              </div>
            ) : (
              <div className="  rounded-xl bg-paper p-3 text-sm text-muted">
                <p className="mb-2">Guest chat is available.</p>
                <Link to="/login" className="font-semibold text-accent">
                  Login to save history
                </Link>
              </div>
            )}
          </div>
        </aside>

        <div className="flex min-h-0 min-w-0 flex-col">
          <div
            ref={messagesRef}
            className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
          >
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${message.role === "user"
                    ? "bg-accent text-white"
                    : "border border-line bg-paper"
                    }`}
                >
                  {message.role === "user" ? (
                    <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>
                  ) : (
                    <MarkdownText text={message.content} />
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-line bg-paper px-4 py-3 text-sm text-muted">
                  Thinking...
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="mx-4 mb-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 sm:mx-6">
              {error}
            </div>
          )}

          {mode !== "chat" && (
            <div className="mx-4 mb-2 sm:mx-6">
              <input
                ref={fileRef}
                type="file"
                accept={mode === "pdf" ? "application/pdf,.pdf" : "image/png,image/jpeg,image/webp"}
                onChange={(event) => {
                  setFile(event.target.files?.[0] || null);
                  setError("");
                }}
                className="hidden"
                id="chat-file"
              />
              <label
                htmlFor="chat-file"
                className={`flex cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-3 text-sm ${file ? "border-have bg-have/5" : "border-line bg-paper text-muted"
                  }`}
              >
                <FiPaperclip className="text-lg" />
                <span className="min-w-0 truncate">
                  {file
                    ? file.name
                    : mode === "pdf"
                      ? "Choose a resume PDF (max 10 MB)"
                      : "Choose an image (PNG, JPG or WebP, max 5 MB)"}
                </span>
              </label>
            </div>
          )}

          <div className="border-t border-line p-3 sm:p-4">
            <div className="flex items-end gap-2 rounded-xl border border-line bg-white p-2 focus-within:border-accent">
              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder={
                  mode === "chat"
                    ? "Ask anything..."
                    : mode === "image"
                      ? "What should I analyze in this image?"
                      : "Ask for career options, skill gaps or resume feedback..."
                }
                className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
              />
              <button
                type="button"
                onClick={sendMessage}
                disabled={loading}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-accent text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                aria-label="Send message"
              >
                <FiSend />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
