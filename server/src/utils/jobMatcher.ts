import { jobRoles } from "./jobRoles";

export function matchJobRoles(resumeSkills: string[]) {
  const results = jobRoles.map((job) => {
    const matchedSkills = job.skills.filter((requiredSkill) =>
      resumeSkills.some(
        (resumeSkill) =>
          resumeSkill.toLowerCase() === requiredSkill.toLowerCase()
      )
    );

    const missingSkills = job.skills.filter(
      (requiredSkill) =>
        !resumeSkills.some(
          (resumeSkill) =>
            resumeSkill.toLowerCase() === requiredSkill.toLowerCase()
        )
    );

    const matchPercentage = Math.round(
      (matchedSkills.length / job.skills.length) * 100
    );

    return {
      role: job.role,
      matchPercentage,
      matchedSkills,
      missingSkills,
    };
  });

  // Highest match first
  return results.sort(
    (a, b) => b.matchPercentage - a.matchPercentage
  );
}