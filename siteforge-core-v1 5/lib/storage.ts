import type { SiteForgeProject } from "@/types/project";

const KEY = "siteforge-core-v1";

export function loadProject(): SiteForgeProject | null {
  if (typeof window === "undefined") return null;

  try {
    const value = window.localStorage.getItem(KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export function saveProject(project: SiteForgeProject) {
  window.localStorage.setItem(KEY, JSON.stringify(project));
}
