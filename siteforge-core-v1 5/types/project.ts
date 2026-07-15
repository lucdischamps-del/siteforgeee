export type ProjectFile = {
  path: string;
  language: "html" | "css" | "javascript" | "typescript" | "json";
  content: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  status?: "thinking" | "complete" | "error";
  steps?: string[];
};

export type ProjectVersion = {
  id: string;
  label: string;
  createdAt: string;
  files: ProjectFile[];
};

export type SiteForgeProject = {
  id: string;
  name: string;
  files: ProjectFile[];
  messages: ChatMessage[];
  versions: ProjectVersion[];
  selectedFile: string;
  updatedAt: string;
};

export type GenerateRequest = {
  prompt: string;
  files: ProjectFile[];
};

export type GenerateResponse = {
  summary: string;
  steps: string[];
  files: ProjectFile[];
  changedFiles: string[];
};
