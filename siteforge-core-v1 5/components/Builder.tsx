"use client";

import Editor from "@monaco-editor/react";
import {
  ChevronDown,
  Code2,
  Eye,
  FileCode2,
  Folder,
  History,
  Monitor,
  Play,
  Plus,
  Redo2,
  Send,
  Smartphone,
  Sparkles,
  Tablet,
  Undo2
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { createDefaultProject } from "@/lib/defaultProject";
import { createPreviewDocument } from "@/lib/preview";
import { loadProject, saveProject } from "@/lib/storage";
import type {
  ChatMessage,
  GenerateResponse,
  ProjectFile,
  SiteForgeProject
} from "@/types/project";

type ViewMode = "preview" | "code";
type DeviceMode = "desktop" | "tablet" | "mobile";

const deviceWidths: Record<DeviceMode, string> = {
  desktop: "100%",
  tablet: "820px",
  mobile: "390px"
};

function fileLabel(path: string) {
  return path.replace(/^\//, "");
}

function languageForEditor(file?: ProjectFile) {
  if (!file) return "plaintext";
  if (file.language === "javascript") return "javascript";
  return file.language;
}

export default function Builder() {
  const [project, setProject] = useState<SiteForgeProject>(() => createDefaultProject());
  const [ready, setReady] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<ViewMode>("preview");
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const saved = loadProject();
    if (saved) setProject(saved);
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveProject(project);
  }, [project, ready]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.data?.source !== "siteforge-preview") return;
      if (event.data.type === "notice") {
        setNotice(event.data.message);
        window.setTimeout(() => setNotice(""), 2200);
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const selectedFile = useMemo(
    () => project.files.find((file) => file.path === project.selectedFile),
    [project]
  );

  const preview = useMemo(
    () => createPreviewDocument(project.files),
    [project.files]
  );

  function updateFile(content: string) {
    setProject((current) => ({
      ...current,
      updatedAt: new Date().toISOString(),
      files: current.files.map((file) =>
        file.path === current.selectedFile ? { ...file, content } : file
      )
    }));
  }

  function saveVersion(label: string) {
    setProject((current) => ({
      ...current,
      versions: [
        ...current.versions,
        {
          id: crypto.randomUUID(),
          label,
          createdAt: new Date().toISOString(),
          files: structuredClone(current.files)
        }
      ]
    }));
  }

  function restorePrevious() {
    const version = project.versions.at(-1);
    if (!version) return;

    setProject((current) => ({
      ...current,
      files: structuredClone(version.files),
      versions: current.versions.slice(0, -1),
      updatedAt: new Date().toISOString()
    }));
  }

  async function submitPrompt(event: FormEvent) {
    event.preventDefault();
    const value = prompt.trim();
    if (!value || busy) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: value
    };

    const assistantId = crypto.randomUUID();
    const assistantMessage: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "Understanding your request…",
      status: "thinking",
      steps: [
        "Reading the current project",
        "Planning the smallest reliable change",
        "Updating the relevant files",
        "Checking the preview"
      ]
    };

    setPrompt("");
    setBusy(true);
    saveVersion(value);

    setProject((current) => ({
      ...current,
      messages: [...current.messages, userMessage, assistantMessage]
    }));

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: value, files: project.files })
      });

      const result = (await response.json()) as GenerateResponse & {
        error?: string;
      };

      if (!response.ok) throw new Error(result.error || "Generation failed");

      setProject((current) => ({
        ...current,
        files: result.files,
        updatedAt: new Date().toISOString(),
        messages: current.messages.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                status: "complete",
                content: result.summary,
                steps: result.changedFiles.map((file) => `Updated ${file}`)
              }
            : message
        )
      }));
    } catch (error) {
      setProject((current) => ({
        ...current,
        messages: current.messages.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                status: "error",
                content:
                  error instanceof Error ? error.message : "Generation failed"
              }
            : message
        )
      }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="builder-shell">
      <aside className="sidebar">
        <div className="logo-row">
          <span className="logo-mark">S</span>
          <strong>SiteForge</strong>
        </div>

        <button className="new-project">
          <Plus size={16} />
          New project
        </button>

        <div className="side-label">Project</div>
        <button className="side-item active">
          <Sparkles size={15} />
          Builder
        </button>
        <button className="side-item">
          <Folder size={15} />
          Files
        </button>
        <button className="side-item">
          <History size={15} />
          Versions
        </button>

        <div className="side-label">Files</div>
        <div className="file-list">
          {project.files.map((file) => (
            <button
              key={file.path}
              className={`file-item ${
                file.path === project.selectedFile ? "active" : ""
              }`}
              onClick={() =>
                setProject((current) => ({
                  ...current,
                  selectedFile: file.path
                }))
              }
            >
              <FileCode2 size={14} />
              {fileLabel(file.path)}
            </button>
          ))}
        </div>

        <div className="sidebar-footer">
          <div>
            <span className="status-dot" />
            <strong>Local workspace</strong>
          </div>
          <small>Project changes are stored on this device.</small>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div className="project-name">
            <span className="status-dot" />
            <input
              value={project.name}
              onChange={(event) =>
                setProject((current) => ({
                  ...current,
                  name: event.target.value
                }))
              }
            />
            <span>Saved</span>
          </div>

          <div className="top-actions">
            <button onClick={restorePrevious}>
              <Undo2 size={15} />
              Undo
            </button>
            <button>
              <Redo2 size={15} />
              Redo
            </button>
            <button className="publish">
              <Play size={15} />
              Publish
            </button>
          </div>
        </header>

        <div className="main-grid">
          <section className="chat-panel">
            <header className="panel-title">
              <div>
                <h1>Build with AI</h1>
                <p>SiteForge updates the real project files.</p>
              </div>
              <span>Core v1</span>
            </header>

            <div className="messages">
              {project.messages.length === 0 && (
                <div className="welcome-card">
                  <Sparkles size={18} />
                  <strong>Describe what you want to build.</strong>
                  <p>
                    Start with one strong flow. We will add auth, payments,
                    databases and deployment after the core editing loop works.
                  </p>
                  <button
                    onClick={() =>
                      setPrompt(
                        "Redesign this into a premium barber website with a working booking section and strong animations."
                      )
                    }
                  >
                    Try a barber website
                  </button>
                </div>
              )}

              {project.messages.map((message) => (
                <article
                  key={message.id}
                  className={`message ${message.role} ${message.status || ""}`}
                >
                  {message.role === "assistant" && (
                    <span className="assistant-avatar">S</span>
                  )}
                  <div className="message-body">
                    <p>{message.content}</p>
                    {message.steps && (
                      <div className="message-steps">
                        {message.steps.map((step) => (
                          <span key={step}>{step}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <form className="composer" onSubmit={submitPrompt}>
              <textarea
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Ask SiteForge to build or change something…"
              />
              <div className="composer-row">
                <span>{busy ? "Working on your project…" : "Project-aware edit"}</span>
                <button disabled={busy || !prompt.trim()}>
                  <Send size={15} />
                  {busy ? "Building" : "Apply changes"}
                </button>
              </div>
            </form>
          </section>

          <section className="output-panel">
            <header className="output-toolbar">
              <div className="segmented">
                <button
                  className={view === "preview" ? "active" : ""}
                  onClick={() => setView("preview")}
                >
                  <Eye size={14} />
                  Preview
                </button>
                <button
                  className={view === "code" ? "active" : ""}
                  onClick={() => setView("code")}
                >
                  <Code2 size={14} />
                  Code
                </button>
              </div>

              {view === "preview" && (
                <div className="segmented">
                  <button
                    className={device === "desktop" ? "active" : ""}
                    onClick={() => setDevice("desktop")}
                  >
                    <Monitor size={14} />
                  </button>
                  <button
                    className={device === "tablet" ? "active" : ""}
                    onClick={() => setDevice("tablet")}
                  >
                    <Tablet size={14} />
                  </button>
                  <button
                    className={device === "mobile" ? "active" : ""}
                    onClick={() => setDevice("mobile")}
                  >
                    <Smartphone size={14} />
                  </button>
                </div>
              )}
            </header>

            {view === "preview" ? (
              <div className="preview-stage">
                <iframe
                  title="Website preview"
                  sandbox="allow-scripts allow-forms allow-modals"
                  srcDoc={preview}
                  style={{ width: deviceWidths[device] }}
                />
              </div>
            ) : (
              <div className="code-stage">
                <div className="code-filebar">
                  <FileCode2 size={14} />
                  {selectedFile?.path}
                  <ChevronDown size={14} />
                </div>
                <Editor
                  height="100%"
                  theme="vs-dark"
                  language={languageForEditor(selectedFile)}
                  value={selectedFile?.content || ""}
                  onChange={(value) => updateFile(value || "")}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    padding: { top: 18 },
                    wordWrap: "on",
                    scrollBeyondLastLine: false,
                    automaticLayout: true
                  }}
                />
              </div>
            )}
          </section>
        </div>
      </section>

      {notice && <div className="toast">{notice}</div>}
    </main>
  );
}
