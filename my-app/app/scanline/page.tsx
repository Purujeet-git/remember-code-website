"use client";

import Link from "next/link";
import { useState } from "react";
import { ScanlineBanner } from "@/components/ScanlineBanner";

export default function ScanlineDemoPage() {
  const [text, setText] = useState("REMEMBER");
  const [speed, setSpeed] = useState(6);
  const [radius, setRadius] = useState(150);
  const [decay, setDecay] = useState(600);
  const [cell, setCell] = useState(10);

  return (
    <main className="min-h-screen bg-[#10141D] text-[#EEF0F4] flex flex-col">
      <div className="w-full px-6 py-4 flex items-center justify-between border-b border-[#2E3644] font-mono text-[12px]">
        <span>&lt;ScanlineBanner /&gt;</span>
        <Link href="/" className="underline underline-offset-4 hover:text-[#7B93FF]">
          back to home
        </Link>
      </div>

      <div className="w-full border-b border-[#2E3644]">
        <ScanlineBanner
          text={text}
          cell={cell}
          speed={speed}
          radius={radius}
          decay={decay}
          ink="#EEF0F4"
          background="#10141D"
          glitchColor="#7B93FF"
        />
      </div>

      <div className="w-full max-w-[960px] mx-auto px-6 py-10 flex flex-col gap-6 font-mono text-[13px]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <label className="flex flex-col gap-2">
            <span>text</span>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={18}
              className="border border-[#2E3644] bg-[#1A202B] px-3 py-2 text-[14px] text-[#EEF0F4]"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span>cell ({cell}px)</span>
            <input
              type="range"
              min={6}
              max={16}
              step={2}
              value={cell}
              onChange={(e) => setCell(Number(e.target.value))}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span>speed ({speed} cells/s)</span>
            <input
              type="range"
              min={0}
              max={16}
              step={1}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span>radius ({radius}px)</span>
            <input
              type="range"
              min={50}
              max={300}
              step={10}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span>decay ({decay}ms)</span>
            <input
              type="range"
              min={150}
              max={1500}
              step={50}
              value={decay}
              onChange={(e) => setDecay(Number(e.target.value))}
            />
          </label>
        </div>
      </div>
    </main>
  );
}
