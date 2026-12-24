
export function estimateTokens(content: string): number {
  if (content.length === 0) {
    return 0;
  }

  const characterCount = Array.from(content).length;

  return Math.ceil(characterCount / 4);
}
