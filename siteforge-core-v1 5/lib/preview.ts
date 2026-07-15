import type { ProjectFile } from "@/types/project";

function read(files: ProjectFile[], path: string) {
  return files.find((file) => file.path === path)?.content ?? "";
}

export function createPreviewDocument(files: ProjectFile[]) {
  const html = read(files, "/index.html");
  const css = read(files, "/styles.css");
  const js = read(files, "/script.js").replace(/<\/script>/gi, "<\\/script>");

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <style>${css}</style>
</head>
<body>
  ${html}
  <script>
    (() => {
      const notify = (message) => parent.postMessage({
        source: "siteforge-preview",
        type: "notice",
        message
      }, "*");

      document.addEventListener("click", (event) => {
        const anchor = event.target.closest("a");
        if (!anchor) return;

        const href = anchor.getAttribute("href") || "";
        if (href.startsWith("#")) return;

        if (href.startsWith("/") || /^https?:/i.test(href)) {
          event.preventDefault();
          notify("External navigation is disabled inside preview.");
        }
      }, true);
    })();

    ${js}
  <\/script>
</body>
</html>`;
}
