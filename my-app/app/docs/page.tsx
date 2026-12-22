import type { Metadata } from "next";
import { DocsShell } from "@/components/DocsShell";
import { Footer } from "@/components/Footer";
import { MotionConfig } from "@/components/MotionConfig";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "CLI & MCP Documentation",
  description:
    "Complete reference for remember-code CLI commands, MCP tools, client setup, sqlite-vec config, and team playbook packs.",
  alternates: {
    canonical: "/docs",
  },
};

export default function DocsPage() {
  return (
    <>
      <MotionConfig />
      <Nav />
      <main id="main" className="flex-1">
        <DocsShell />
      </main>
      <Footer />
    </>
  );
}
