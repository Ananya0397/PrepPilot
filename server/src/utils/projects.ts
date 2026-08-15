export function extractProjects(text: string): string[] {
  const projects: string[] = [];

  // Find the LAST "Projects" heading.
  // This avoids accidentally picking up "projects"
  // mentioned in the summary/profile section.
  const lowerText = text.toLowerCase();

  const projectsIndex = lowerText.lastIndexOf("projects");

  if (projectsIndex === -1) {
    return [];
  }

  const projectSection = text.substring(projectsIndex + "projects".length);

  // Stop at the next major section
  const stopWords = [
    "experience",
    "work experience",
    "education",
    "certifications",
    "achievements",
    "skills",
  ];

  let endIndex = projectSection.length;

  for (const word of stopWords) {
    const index = projectSection.toLowerCase().indexOf(word);

    if (index !== -1 && index < endIndex) {
      endIndex = index;
    }
  }

  const section = projectSection.substring(0, endIndex);

  // Your resume uses these technology names.
  // We use them only to identify where a project name ends.
  const technologyWords = [
    "Flask",
    "MySQL",
    "HTML",
    "CSS",
    "JavaScript",
    "Python",
    "Machine Learning",
    "Neo4j",
    "Cypher",
    "Java",
    "React",
    "Node.js",
    "MongoDB",
    "SQL",
  ];

  const lines = section
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  for (const line of lines) {
    // Ignore bullet points/descriptions
    if (
      line.startsWith("•") ||
      line.startsWith("-") ||
      line.startsWith("*")
    ) {
      continue;
    }

    // Ignore obvious descriptions
    if (
      /^(developed|built|created|implemented|designed|improved|generated|used)/i.test(
        line
      )
    ) {
      continue;
    }
// Ignore technology-stack lines
if (
  /^(Flask|MySQL|HTML|CSS|JavaScript|Python|Machine Learning|Neo4j|Cypher|Java|React|Node\.js|MongoDB|SQL|C\+\+|C)(\s*[—-]\s*(Flask|MySQL|HTML|CSS|JavaScript|Python|Machine Learning|Neo4j|Cypher|Java|React|Node\.js|MongoDB|SQL|C\+\+|C))*$/i.test(
    line
  )
) {
  continue;
}
    // Remove technology stack from the end
    let projectName = line;

    for (const technology of technologyWords) {
      const index = projectName
        .toLowerCase()
        .indexOf("," + technology.toLowerCase());

      if (index !== -1) {
        projectName = projectName.substring(0, index);
        break;
      }
    }

    projectName = projectName
      .replace(/[,\s]+$/, "")
      .trim();

    if (
      projectName.length > 5 &&
      projectName.length < 100 &&
      !/^(project|projects)$/i.test(projectName)
    ) {
      projects.push(projectName);
    }
  }

  return [...new Set(projects)];
}