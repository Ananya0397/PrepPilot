export function generateRecommendations(
  skills: string[],
  education: string[],
  projects: string[],
  experience: string[],
  certifications: string[]
): string[] {
  const recommendations: string[] = [];

  // Skills
  if (skills.length === 0) {
    recommendations.push(
      "⚠️ No technical skills detected. Add relevant technical skills to your resume."
    );
  } else if (skills.length < 5) {
    recommendations.push(
      "🧠 Your resume has only a few technical skills. Consider adding more relevant skills."
    );
  } else {
    recommendations.push(
      "✅ Good technical skill coverage."
    );
  }

  // Education
  if (education.length === 0) {
    recommendations.push(
      "🎓 No education information detected. Make sure your degree and college details are included."
    );
  } else {
    recommendations.push(
      "✅ Education information detected."
    );
  }

  // Projects
  if (projects.length === 0) {
    recommendations.push(
      "📁 No projects detected. Add academic or personal projects to demonstrate your practical skills."
    );
  } else if (projects.length < 3) {
    recommendations.push(
      "📁 Consider adding more projects to demonstrate your practical experience."
    );
  } else {
    recommendations.push(
      "✅ Good project coverage."
    );
  }

  // Experience
  if (experience.length === 0) {
    recommendations.push(
      "⚠️ No work experience detected. Consider adding internships, freelance work, or relevant practical experience."
    );
  } else {
    recommendations.push(
      "✅ Work experience detected."
    );
  }

  // Certifications
  if (certifications.length === 0) {
    recommendations.push(
      "📜 No certifications detected. Consider adding relevant certifications or courses."
    );
  } else {
    recommendations.push(
      "✅ Certifications detected."
    );
  }

  return recommendations;
}