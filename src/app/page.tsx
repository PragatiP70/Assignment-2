
"use client";

import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bot,
  Send,
  Plus,
  Trash2,
  User,
  Sparkles,
  MessageCircle,
  Loader2,
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(e?: React.FormEvent) {
    e?.preventDefault();

    const text = input.trim();

    if (!text || loading) return;

    const updatedMessages: Message[] = [
      ...messages,
      { role: "user", content: text },
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to get AI response.");
      }

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    setMessages([]);
    setInput("");
    setError("");
  }

  const suggestions = [
    "Explain artificial intelligence",
    "Write a Java program",
    "Give me a study timetable",
    "What is machine learning?",
  ];

  return (
    <main className="min-h-screen bg-[#0b1020] text-white flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-72 flex-col border-r border-white/10 bg-[#10172a] p-5">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-violet-600 p-3 rounded-xl">
            <Bot size={25} />
          </div>

          <div>
            <h1 className="font-bold text-xl">SmartAI</h1>
            <p className="text-xs text-gray-400">AI Chat Assistant</p>
          </div>
        </div>

        <button
          onClick={newChat}
          className="flex items-center gap-3 bg-violet-600 hover:bg-violet-700 rounded-xl p-3 font-medium transition"
        >
          <Plus size={19} />
          New Chat
        </button>

        <div className="mt-10">
          <p className="text-xs uppercase tracking-widest text-gray-500 mb-4">
            Features
          </p>

          {[
            "General Questions",
            "Programming Help",
            "Education",
            "Creative Writing",
          ].map((item) => (
            <div
              key={item}
              className="flex gap-3 items-center text-gray-400 p-3 text-sm"
            >
              <MessageCircle size={17} />
              {item}
            </div>
          ))}
        </div>

        <div className="mt-auto border-t border-white/10 pt-5">
          <p className="text-xs text-gray-500">
            Powered by Google Gemini AI
          </p>
          <p className="text-xs text-gray-600 mt-2">
            Your current conversation is stored in this session.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <section className="flex-1 flex flex-col min-w-0 h-screen">
        {/* Header */}
        <header className="h-16 border-b border-white/10 flex items-center justify-between px-5 md:px-8">
          <div>
            <h2 className="font-semibold">AI Assistant</h2>
            <p className="text-xs text-green-400">
              ● Online and ready
            </p>
          </div>

          <button
            onClick={newChat}
            className="flex items-center gap-2 text-sm text-gray-300 hover:text-white border border-white/10 rounded-lg px-3 py-2"
          >
            <Trash2 size={15} />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 md:px-10 py-8">
          <div className="max-w-4xl mx-auto">
            {messages.length === 0 ? (
              <div className="min-h-[65vh] flex flex-col items-center justify-center text-center">
                <div className="bg-violet-600/20 border border-violet-500/30 rounded-2xl p-5 mb-6">
                  <Sparkles size={40} className="text-violet-400" />
                </div>

                <h1 className="text-3xl md:text-5xl font-bold mb-4">
                  Welcome to <span className="text-violet-400">SmartAI</span>
                </h1>

                <p className="text-gray-400 max-w-lg mb-10">
                  Your intelligent AI assistant. Ask questions, learn
                  new things, write code and explore your ideas.
                </p>

                <div className="grid sm:grid-cols-2 gap-3 w-full max-w-2xl">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        setInput(suggestion);
                      }}
                      className="text-left bg-[#151e33] border border-white/10 hover:border-violet-500/70 rounded-xl p-4 text-sm text-gray-300 transition"
                    >
                      <Sparkles
                        size={16}
                        className="text-violet-400 mb-2"
                      />
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-7">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex gap-3 ${
                      message.role === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="w-9 h-9 shrink-0 bg-violet-600 rounded-xl flex items-center justify-center">
                        <Bot size={20} />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                        message.role === "user"
                          ? "bg-violet-600 text-white"
                          : "bg-[#151e33] border border-white/10 text-gray-200"
                      }`}
                    >
                      {message.role === "assistant" ? (
                        <div className="markdown-content text-sm leading-7">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <p className="text-sm whitespace-pre-wrap">
                          {message.content}
                        </p>
                      )}
                    </div>

                    {message.role === "user" && (
                      <div className="w-9 h-9 shrink-0 bg-gray-700 rounded-xl flex items-center justify-center">
                        <User size={19} />
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center">
                      <Bot size={20} />
                    </div>

                    <div className="bg-[#151e33] border border-white/10 rounded-xl px-4 py-3 flex items-center gap-2 text-sm text-gray-400">
                      <Loader2 className="animate-spin" size={17} />
                      SmartAI is thinking...
                    </div>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>
            )}

            {error && (
              <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm">
                {error}
                <button
                  onClick={() => setError("")}
                  className="ml-3 underline"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Input */}
        <div className="border-t border-white/10 p-4 md:p-6">
          <form
            onSubmit={sendMessage}
            className="max-w-4xl mx-auto flex items-end gap-3 bg-[#151e33] border border-white/10 rounded-2xl p-3 focus-within:border-violet-500"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask SmartAI anything..."
              rows={1}
              disabled={loading}
              className="flex-1 resize-none bg-transparent outline-none text-white placeholder-gray-500 px-2 py-2 max-h-32"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed p-3 rounded-xl transition"
            >
              <Send size={19} />
            </button>
          </form>

          <p className="text-center text-xs text-gray-600 mt-3">
            SmartAI can make mistakes. Verify important information.
          </p>
        </div>
      </section>
    </main>
  );
}
