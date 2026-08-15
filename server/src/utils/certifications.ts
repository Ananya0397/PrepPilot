export function extractCertifications(text: string): string[] {
  const certifications: string[] = [];

  const lowerText = text.toLowerCase();

  // Find Achievements section
  const achievementsIndex = lowerText.lastIndexOf("achievements");

  if (achievementsIndex === -1) {
    return [];
  }

  const section = text.substring(
    achievementsIndex + "achievements".length
  );

  // Stop at the next section
  const interestsIndex = section
    .toLowerCase()
    .indexOf("interests");

  const certificationSection =
    interestsIndex !== -1
      ? section.substring(0, interestsIndex)
      : section;

  const lines = certificationSection
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  for (const line of lines) {
    const cleanedLine = line
      .replace(/^[•\-*]\s*/, "")
      .replace(/\.$/, "")
      .trim();

    if (!cleanedLine) {
      continue;
    }

    // Ignore the heading
    if (/^achievements$/i.test(cleanedLine)) {
      continue;
    }

    // Detect certification/course related entries
    if (
      /infosys|springboard|foundation|skills|certification|certificate|course/i.test(
        cleanedLine
      )
    ) {
      certifications.push(cleanedLine);
    }
  }

  return [...new Set(certifications)];
}