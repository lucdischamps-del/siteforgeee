import { NextResponse } from "next/server";
import { z } from "zod";
import type { GenerateResponse, ProjectFile } from "@/types/project";

const FileSchema = z.object({
  path: z.string(),
  language: z.enum(["html", "css", "javascript", "typescript", "json"]),
  content: z.string()
});

const RequestSchema = z.object({
  prompt: z.string().min(1),
  files: z.array(FileSchema)
});

function replaceFile(
  files: ProjectFile[],
  path: string,
  updater: (content: string) => string
) {
  return files.map((file) =>
    file.path === path ? { ...file, content: updater(file.content) } : file
  );
}

function buildBarberSite(files: ProjectFile[]): ProjectFile[] {
  let next = replaceFile(files, "/index.html", () => `<main class="site">
  <nav class="nav">
    <strong>CROWN & BLADE</strong>
    <div>
      <a href="#services">Services</a>
      <a href="#booking">Book</a>
    </div>
  </nav>

  <section class="hero">
    <div class="hero-copy reveal">
      <span class="eyebrow">WATFORD · EST. 2026</span>
      <h1>Precision cuts.<br />Proper confidence.</h1>
      <p>Premium barbering, honest advice and a relaxed experience designed around you.</p>
      <a class="cta" href="#booking">Book your chair</a>
    </div>
    <div class="hero-image" aria-label="Barber at work"></div>
  </section>

  <section id="services" class="services reveal">
    <span class="eyebrow">SERVICES</span>
    <h2>Everything you need to look your best.</h2>
    <div class="service-list">
      <article><span>01</span><h3>Signature cut</h3><strong>£28</strong></article>
      <article><span>02</span><h3>Skin fade</h3><strong>£32</strong></article>
      <article><span>03</span><h3>Cut & beard</h3><strong>£42</strong></article>
    </div>
  </section>

  <section id="booking" class="booking reveal">
    <div>
      <span class="eyebrow">ONLINE BOOKING</span>
      <h2>Choose a time that works.</h2>
    </div>
    <form id="booking-form">
      <select required>
        <option value="">Choose a service</option>
        <option>Signature cut</option>
        <option>Skin fade</option>
        <option>Cut & beard</option>
      </select>
      <input type="date" required />
      <div class="times">
        <button type="button" data-time="09:00">09:00</button>
        <button type="button" data-time="10:30">10:30</button>
        <button type="button" data-time="12:00">12:00</button>
        <button type="button" data-time="14:30">14:30</button>
        <button type="button" data-time="16:00">16:00</button>
        <button type="button" data-time="18:00">18:00</button>
      </div>
      <input placeholder="Your name" required />
      <input type="email" placeholder="Email" required />
      <button class="submit" type="submit">Confirm booking</button>
      <p id="booking-result"></p>
    </form>
  </section>
</main>`);

  next = replaceFile(next, "/styles.css", () => `:root {
  --cream: #eee8dc;
  --ink: #17120f;
  --gold: #a17c49;
}

* { box-sizing: border-box; }

html { scroll-behavior: smooth; }

body {
  margin: 0;
  background: var(--cream);
  color: var(--ink);
  font-family: Arial, sans-serif;
}

a { color: inherit; text-decoration: none; }

.nav {
  height: 78px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 5vw;
  border-bottom: 1px solid rgba(23,18,15,.2);
}

.nav strong { letter-spacing: .14em; }

.nav div { display: flex; gap: 24px; }

.hero {
  min-height: calc(100vh - 78px);
  display: grid;
  grid-template-columns: 1.05fr .95fr;
}

.hero-copy {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 8vw 6vw;
}

.eyebrow {
  color: var(--gold);
  font-size: 11px;
  font-weight: 900;
  letter-spacing: .2em;
}

h1, h2 {
  margin: 20px 0;
  font-family: Georgia, serif;
  letter-spacing: -.055em;
}

h1 {
  font-size: clamp(58px, 9vw, 126px);
  line-height: .86;
}

h2 {
  max-width: 850px;
  font-size: clamp(42px, 6vw, 78px);
  line-height: .96;
}

p {
  color: #665e55;
  font-size: 18px;
  line-height: 1.65;
}

.cta, .submit {
  width: fit-content;
  border: 0;
  background: var(--ink);
  color: white;
  padding: 15px 19px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: .07em;
}

.hero-image {
  min-height: 620px;
  background:
    linear-gradient(180deg, transparent, rgba(0,0,0,.3)),
    url("https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1400&q=88")
    center / cover;
}

.services, .booking {
  padding: 100px 7vw;
}

.service-list {
  border-top: 1px solid #a89d8f;
}

.service-list article {
  display: grid;
  grid-template-columns: 60px 1fr auto;
  align-items: center;
  padding: 26px 0;
  border-bottom: 1px solid #a89d8f;
}

.service-list h3 { font-size: 25px; }

.booking {
  display: grid;
  grid-template-columns: .8fr 1.2fr;
  gap: 70px;
  background: #17120f;
  color: white;
}

.booking form {
  display: grid;
  gap: 13px;
  padding: 28px;
  background: white;
  color: var(--ink);
}

.booking input, .booking select {
  width: 100%;
  padding: 13px;
  border: 1px solid #d5cfc7;
}

.times {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 9px;
}

.times button {
  padding: 12px;
  border: 1px solid #c9c1b8;
  background: transparent;
}

.times button.selected {
  border-color: var(--gold);
  background: var(--gold);
  color: white;
}

.reveal {
  opacity: 0;
  transform: translateY(25px);
  transition: .7s ease;
}

.reveal.visible {
  opacity: 1;
  transform: none;
}

@media (max-width: 760px) {
  .nav div { display: none; }
  .hero, .booking { grid-template-columns: 1fr; }
  .hero-copy { padding: 18vw 7vw; }
  .hero-image { min-height: 430px; }
  .times { grid-template-columns: repeat(2, 1fr); }
}`);

  next = replaceFile(next, "/script.js", () => `document.querySelectorAll(".reveal").forEach((element) => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  observer.observe(element);
});

let selectedTime = "";

document.querySelectorAll("[data-time]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-time]").forEach((item) => {
      item.classList.remove("selected");
    });

    button.classList.add("selected");
    selectedTime = button.dataset.time || "";
  });
});

document.querySelector("#booking-form")?.addEventListener("submit", (event) => {
  event.preventDefault();

  const result = document.querySelector("#booking-result");

  if (!selectedTime) {
    if (result) result.textContent = "Please choose an available time.";
    return;
  }

  if (result) {
    result.textContent = "Booking request received for " + selectedTime + ".";
  }
});`);

  return next;
}

function applyDeterministicEdit(
  prompt: string,
  files: ProjectFile[]
): GenerateResponse {
  const lower = prompt.toLowerCase();
  let next = structuredClone(files);
  const changed = new Set<string>();

  if (/barber|haircut|booking/.test(lower)) {
    next = buildBarberSite(next);
    changed.add("/index.html");
    changed.add("/styles.css");
    changed.add("/script.js");

    return {
      summary:
        "Built a premium barber website with a working booking flow, responsive layout and scroll animations.",
      steps: [],
      files: next,
      changedFiles: [...changed]
    };
  }

  if (/purple|violet/.test(lower)) {
    next = replaceFile(next, "/styles.css", (content) =>
      content.replace(/--accent:\s*[^;]+;/, "--accent: #6c4df6;")
    );
    changed.add("/styles.css");
  }

  if (/black|dark/.test(lower)) {
    next = replaceFile(next, "/styles.css", (content) =>
      content
        .replace(/--bg:\s*[^;]+;/, "--bg: #0d0f14;")
        .replace(/--ink:\s*[^;]+;/, "--ink: #f6f7fb;")
    );
    changed.add("/styles.css");
  }

  if (/headline|title/.test(lower)) {
    const quoted = prompt.match(/["“](.+?)["”]/)?.[1];
    if (quoted) {
      next = replaceFile(next, "/index.html", (content) =>
        content.replace(/<h1>[\s\S]*?<\/h1>/, `<h1>${quoted}</h1>`)
      );
      changed.add("/index.html");
    }
  }

  if (changed.size === 0) {
    return {
      summary:
        "The core editing loop is working, but this mock provider does not support that request yet. Connect the hosted AI provider in Phase 2.",
      steps: [],
      files,
      changedFiles: []
    };
  }

  return {
    summary: `Applied the requested change to ${[...changed].join(", ")}.`,
    steps: [],
    files: next,
    changedFiles: [...changed]
  };
}

export async function POST(request: Request) {
  try {
    const parsed = RequestSchema.parse(await request.json());
    const result = applyDeterministicEdit(parsed.prompt, parsed.files);

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Invalid generation request"
      },
      { status: 400 }
    );
  }
}
