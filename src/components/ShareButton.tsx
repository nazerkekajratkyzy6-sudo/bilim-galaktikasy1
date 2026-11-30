"use client";
import { useState } from "react";
import { IconShare } from "./Icons";

export default function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title, text: title, url }); } catch { /* cancelled */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  }
  return (
    <button onClick={share} className="btn btn-ghost">
      <IconShare className="w-5 h-5" /> {copied ? "Сілтеме көшірілді" : "Бөлісу"}
    </button>
  );
}
