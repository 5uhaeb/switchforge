export type PageAssets = {
  scripts: string[];
  legacyScripts: string[];
  styles: string[];
  fonts: string[];
};

export type PageChunks = PageAssets & { entry: string[]; lazy: string[] };

type Rewrite = (url: string, source: string) => string | undefined;
type StaticPage = { route: string; kind: string; dir: string };

export function gzipSize(buffer: Uint8Array): number;
export function pageAssets(html: string): PageAssets;
export function chunkReferences(source: string): string[];
export function createBuildReader(outDir: string): {
  read(url: string): string;
  size(url: string): number;
  html(route: string): string;
  toolPage(category: string, slug: string): PageChunks;
  staticPage(route: string): PageChunks;
  reachable(start: string[], rewrite?: Rewrite): string[];
  filePath(url: string): string;
};
export function builtTools(outDir: string): string[];
export function builtStaticPages(outDir: string, categories: string[]): StaticPage[];
