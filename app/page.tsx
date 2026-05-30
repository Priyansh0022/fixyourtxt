"use client";

import { useState, useEffect, useRef } from "react";

const rotatingPlatforms = ["X", "LinkedIn", "Instagram", "Facebook", "Reddit", "Threads"];

const LOADING_MESSAGES = [
  "✨ Repurposing your content across platforms…",
  "🚀 We're working on it, sit tight!",
  "⏱️ Your time is getting saved right now…",
  "🧠 We is thinking so you don't have to…",
  "💡 Tailoring every word for every audience…",
  "📱 Just a few more seconds, almost there!",
  "🎯 Making it perfect for each platform…",
  "⚡ Repurposing at the speed of AI…",
];

const PLATFORM_INFO: Record<
  string,
  { name: string; icon: string; color: string; charLimit?: number }
> = {
  twitter:  { name: "Twitter / X",   icon: "𝕏",  color: "#1d9bf0", charLimit: 280 },
  linkedin: { name: "LinkedIn",       icon: "in", color: "#0a66c2", charLimit: 3000 },
  instagram:{ name: "Instagram",      icon: "📸", color: "#e1306c", charLimit: 2200 },
  facebook: { name: "Facebook",       icon: "f",  color: "#1877f2", charLimit: 63206 },
  threads:  { name: "Threads (Meta)", icon: "@",  color: "#ffffff", charLimit: 500 },
  reddit:   { name: "Reddit",         icon: "🤖", color: "#ff4500" },
};

interface PlatformData {
  content?: string;
  title?: string;
  body?: string;
  wordCount?: number;
}

interface RepurposeResult {
  original: string;
  platforms: Record<string, PlatformData>;
}

export default function Home() {
  const [text, setText] = useState("");
  const [submittedText, setSubmittedText] = useState("");
  const [currentPlatform, setCurrentPlatform] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [result, setResult] = useState<RepurposeResult | null>(null);
  const [error, setError] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isSubmitted = !!(result || loading || error);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPlatform((prev) => (prev + 1) % rotatingPlatforms.length);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Typewriter effect: type each message char-by-char, then wait 3s, then move to next
  useEffect(() => {
    if (!loading) {
      setTypedText("");
      setLoadingMsgIndex(0);
      return;
    }

    const fullMsg = LOADING_MESSAGES[loadingMsgIndex];
    let charIndex = 0;
    setTypedText("");

    // Type out characters at 40ms each
    const typeInterval = setInterval(() => {
      charIndex++;
      setTypedText(fullMsg.slice(0, charIndex));
      if (charIndex >= fullMsg.length) {
        clearInterval(typeInterval);
        // After fully typed, wait 3s then advance to next message
        setTimeout(() => {
          setLoadingMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
        }, 3000);
      }
    }, 40);

    return () => clearInterval(typeInterval);
  }, [loading, loadingMsgIndex]);

  useEffect(() => {
    if (textareaRef.current && !isSubmitted) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        200
      )}px`;
    }
  }, [text, isSubmitted]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || loading) return;

    console.log("text entered");

    setSubmittedText(text);
    setText("");
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const response = await fetch("/api/repurpose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to repurpose content");
      setResult(data);
      console.log("gemini is done with the work");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setResult(null);
    setError("");
    setText("");
    setSubmittedText("");
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* ───── LANDING STATE ───── */}
      {!isSubmitted && (
        <div className="flex-1 flex flex-col">
          {/* Title — occupies upper 55% */}
          <div className="flex-[55] flex items-center justify-center">
            <div className="text-center select-none">
              <h1 className="text-5xl font-bold mb-3 tracking-tight">FixYourTxt</h1>
              <p className="text-gray-500 text-base">
                Repurpose your content for every platform
              </p>
            </div>
          </div>

          {/* Input — occupies lower 45%, input sits at top of this section */}
          <div className="flex-[45] flex flex-col items-center px-4 pt-2 pb-10">
            <div className="w-full max-w-2xl">
              <form onSubmit={handleSubmit}>
                <div className="bg-gray-950 border border-gray-700 rounded-3xl p-4 shadow-lg hover:border-gray-600 focus-within:border-gray-500 transition-all flex items-end gap-3">
                  <textarea
                    ref={textareaRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={`Message FixYourTxt for ${rotatingPlatforms[currentPlatform]}…`}
                    rows={1}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit(e as unknown as React.FormEvent);
                      }
                    }}
                    className="flex-1 bg-transparent text-gray-100 placeholder-gray-600 focus:outline-none resize-none text-base leading-6 max-h-48 py-1 px-4"
                  />
                  <button
                    type="submit"
                    disabled={!text.trim()}
                    className={`flex-shrink-0 p-3 rounded-full transition-all ${
                      !text.trim()
                        ? "bg-gray-800 text-gray-600 cursor-not-allowed opacity-40"
                        : "bg-gray-100 text-black hover:bg-white hover:scale-110"
                    }`}
                    title="Send"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0l-7 7m7-7l7 7" />
                    </svg>
                  </button>
                </div>
              </form>
              <p className="text-xs text-gray-600 text-center mt-3">
                Press Enter or click the button to repurpose your text
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ───── SUBMITTED STATE ───── */}
      {isSubmitted && (
        <div className="flex-1 flex flex-col px-4 py-8">
          <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">

            {/* Top bar: submitted text + clear button — vertically aligned */}
            <div className="flex items-start justify-between gap-6">
              <p className="text-gray-300 text-base leading-relaxed flex-1">
                {submittedText}
              </p>
              <button
                onClick={handleClear}
                className="flex-shrink-0 px-4 py-2 rounded-lg border border-gray-700 hover:bg-gray-900 transition-colors text-sm font-medium"
              >
                Clear
              </button>
            </div>

            {/* Disabled input box */}
            <div className="w-full">
              <div className="bg-gray-950 border border-gray-800 rounded-3xl p-4 flex items-end gap-3 opacity-40 cursor-not-allowed">
                <div className="flex-1 py-1 px-4 text-gray-700 text-base select-none">
                  Enter text to repurpose…
                </div>
                <div className="flex-shrink-0 p-3 rounded-full bg-gray-800">
                  <svg
                    className="w-5 h-5 text-gray-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0l-7 7m7-7l7 7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Loading — typewriter messages */}
            {loading && (
              <div className="text-center py-10">
                <p className="text-gray-400 text-sm font-mono min-h-[1.5rem]">
                  {typedText}
                  <span className="inline-block w-0.5 h-4 bg-gray-400 ml-0.5 align-middle animate-blink" />
                </p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="bg-red-950 border border-red-700 text-red-300 px-4 py-3 rounded-xl text-sm">
                ⚠️ {error}
              </div>
            )}

            {/* Results grid */}
            {result && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
                {Object.entries(result.platforms).map(([platform, data]) => {
                  const info = PLATFORM_INFO[platform];
                  if (!info) return null;

                  /* ── Reddit card (title + body) ── */
                  if (platform === "reddit") {
                    return (
                      <div
                        key={platform}
                        className="bg-gray-950 border border-gray-800 rounded-2xl p-5 flex flex-col gap-4 hover:border-gray-600 transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold" style={{ color: info.color }}>
                            {info.name}
                          </span>
                          <span className="text-xl">{info.icon}</span>
                        </div>

                        {/* Title section */}
                        <div className="flex flex-col gap-2">
                          <p className="text-xs uppercase tracking-widest text-gray-500">
                            Title
                          </p>
                          <p className="text-gray-200 font-semibold text-sm leading-snug">
                            {data.title}
                          </p>
                          <button
                            onClick={() =>
                              data.title && navigator.clipboard.writeText(data.title)
                            }
                            className="w-full py-1.5 rounded-lg border border-gray-700 text-xs text-gray-400 hover:text-white hover:border-gray-500 transition-all"
                          >
                            Copy Title
                          </button>
                        </div>

                        <div className="border-t border-gray-800" />

                        {/* Body section */}
                        <div className="flex flex-col gap-2">
                          <p className="text-xs uppercase tracking-widest text-gray-500">
                            Body
                          </p>
                          <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                            {data.body}
                          </p>
                          <button
                            onClick={() =>
                              data.body && navigator.clipboard.writeText(data.body)
                            }
                            className="w-full py-1.5 rounded-lg border border-gray-700 text-xs text-gray-400 hover:text-white hover:border-gray-500 transition-all"
                          >
                            Copy Body
                          </button>
                        </div>
                      </div>
                    );
                  }

                  /* ── Standard platform card ── */
                  const charLimit = info.charLimit ?? Infinity;
                  const contentStr = data.content ?? "";
                  const withinLimit = contentStr.length <= charLimit;

                  return (
                    <div
                      key={platform}
                      className="bg-gray-950 border border-gray-800 rounded-2xl p-5 flex flex-col gap-3 hover:border-gray-600 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="text-sm font-bold"
                          style={{ color: info.color }}
                        >
                          {info.name}
                        </span>
                        <span className="text-xl">{info.icon}</span>
                      </div>

                      <p className="text-gray-300 text-sm leading-relaxed flex-1 whitespace-pre-wrap">
                        {contentStr}
                      </p>

                      <div className="flex items-center justify-between border-t border-gray-800 pt-3 text-xs">
                        <span className="text-gray-500">
                          {contentStr.length} / {charLimit} chars
                        </span>
                        <span className={withinLimit ? "text-green-400" : "text-red-400"}>
                          {withinLimit ? "✓ Within limit" : "✗ Too long"}
                        </span>
                      </div>

                      <button
                        onClick={() => navigator.clipboard.writeText(contentStr)}
                        className="w-full py-1.5 rounded-lg border border-gray-700 text-xs text-gray-400 hover:text-white hover:border-gray-500 transition-all"
                      >
                        Copy
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fadeIn 0.45s ease-out; }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }
        .animate-pulse-slow { animation: pulse 1.8s ease-in-out infinite; }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        .animate-blink { animation: blink 0.8s step-start infinite; }
      `}</style>
    </div>
  );
}
