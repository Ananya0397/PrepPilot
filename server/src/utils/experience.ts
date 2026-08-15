export function extractExperience(text: string): string[] {
  const experience: string[] = [];

  // Find "Experience" only when it looks like a section heading
  const headingRegex =
    /(?:^|\n)\s*(?:work experience|professional experience|experience)\s*(?:\n|$)/gi;

  const matches = [...text.matchAll(headingRegex)];

  if (matches.length === 0) {
    return [];
  }

  // Use the LAST actual Experience heading
  const lastMatch = matches[matches.length - 1];

  const startIndex =
    (lastMatch.index ?? 0) + lastMatch[0].length;

  const experienceSection = text.substring(startIndex);

  // Stop at the next major section
  const stopRegex =
    /\n\s*(?:education|projects|certifications|achievements|skills)\s*(?:\n|$)/i;

  const stopMatch = experienceSection.match(stopRegex);

  const section = stopMatch
    ? experienceSection.substring(0, stopMatch.index)
    : experienceSection;

  const lines = section
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  for (const line of lines) {

    // Ignore bullet points
    if (
      line.startsWith("•") ||
      line.startsWith("-") ||
      line.startsWith("*")
    ) {
      continue;
    }

    // Ignore descriptions
    if (
      /^(worked|developed|built|created|implemented|designed|improved|responsible|assisted|helped|managed|used|contributed)/i.test(
        line
      )
    ) {
      continue;
    }

    if (line.length > 5 && line.length < 100) {
      experience.push(line);
    }
  }

  return [...new Set(experience)];
}