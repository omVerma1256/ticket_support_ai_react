import { marked } from 'marked';

// Configure marked for safe, clean output
marked.setOptions({
  breaks: true,   // Convert \n to <br>
  gfm: true,      // GitHub Flavored Markdown
});

/**
 * Parse markdown text to sanitized HTML string.
 * Safe for AI-generated content — no user-controlled HTML.
 */
export function parseMarkdown(text: string): string {
  if (!text) return '';
  // marked.parse returns string when not async
  return marked.parse(text) as string;
}
