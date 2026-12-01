export interface AppInfo {
  name: string;
  description: string;
}

export function parseReadmeTitle(markdown: string, fallback = 'Campanhex'): string {
  const lines = markdown.split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^#\s+(.+)$/);
    if (match && match[1].trim()) {
      return match[1].trim();
    }
  }
  return fallback;
}

export function buildAppInfo(readmeContent: string): AppInfo {
  const name = parseReadmeTitle(readmeContent, 'Campanhex');
  return {
    name,
    description: `${name} web application server.`,
  };
}
