export function calculateResumeScore(
  skills: string[],
  education: string[],
  projects: string[],
  experience: string[],
  certifications: string[]
) {
  let score = 0;

  // Skills - 30 points
  if (skills.length >= 5) {
    score += 30;
  } else if (skills.length >= 3) {
    score += 20;
  } else if (skills.length >= 1) {
    score += 10;
  }

  // Education - 20 points
  if (education.length >= 2) {
    score += 20;
  } else if (education.length >= 1) {
    score += 15;
  }

  // Projects - 20 points
  if (projects.length >= 3) {
    score += 20;
  } else if (projects.length >= 1) {
    score += 10;
  }

  // Experience - 15 points
  if (experience.length >= 2) {
    score += 15;
  } else if (experience.length >= 1) {
    score += 10;
  }

  // Certifications - 15 points
  if (certifications.length >= 2) {
    score += 15;
  } else if (certifications.length >= 1) {
    score += 10;
  }

  return score;
}