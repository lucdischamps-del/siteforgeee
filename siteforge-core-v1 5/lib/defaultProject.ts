import type { SiteForgeProject } from "@/types/project";

export function createDefaultProject(): SiteForgeProject {
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    name: "Untitled project",
    selectedFile: "/index.html",
    updatedAt: now,
    messages: [],
    versions: [],
    files: [
      {
        path: "/index.html",
        language: "html",
        content: `<main class="landing">
  <nav>
    <strong>SiteForge Demo</strong>
    <a href="#contact">Contact</a>
  </nav>

  <section class="hero">
    <span class="eyebrow">Your project starts here</span>
    <h1>Describe the website you want to build.</h1>
    <p>SiteForge will update the real project files and keep every change versioned.</p>
    <button id="cta">Start building</button>
  </section>

  <section id="contact" class="panel">
    <h2>Ready for your first prompt.</h2>
  </section>
</main>`
      },
      {
        path: "/styles.css",
        language: "css",
        content: `:root {
  color-scheme: light;
  --bg: #f6f7fb;
  --ink: #15161a;
  --muted: #6f7280;
  --accent: #6c4df6;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: Inter, Arial, sans-serif;
  background: var(--bg);
  color: var(--ink);
}

nav {
  display: flex;
  justify-content: space-between;
  padding: 24px 7vw;
}

nav a { color: inherit; }

.hero {
  min-height: 70vh;
  display: grid;
  align-content: center;
  padding: 8vw 7vw;
}

.eyebrow {
  color: var(--accent);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: .16em;
  text-transform: uppercase;
}

h1 {
  max-width: 920px;
  margin: 18px 0;
  font-size: clamp(52px, 9vw, 118px);
  line-height: .92;
  letter-spacing: -.065em;
}

p {
  max-width: 620px;
  color: var(--muted);
  font-size: 18px;
  line-height: 1.65;
}

button {
  width: fit-content;
  margin-top: 24px;
  padding: 14px 18px;
  border: 0;
  border-radius: 10px;
  background: var(--accent);
  color: white;
  font-weight: 800;
}

.panel {
  margin: 0 7vw 7vw;
  padding: 44px;
  border-radius: 24px;
  background: white;
}`
      },
      {
        path: "/script.js",
        language: "javascript",
        content: `document.querySelector("#cta")?.addEventListener("click", () => {
  document.querySelector("#contact")?.scrollIntoView({ behavior: "smooth" });
});`
      }
    ]
  };
}
