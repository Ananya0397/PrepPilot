import { learningResources } from "./learningResources";

export function getLearningRecommendations(
  missingSkills: string[]
) {
  return missingSkills
    .filter((skill) => learningResources[skill])
    .map((skill) => ({
      skill,
      description: learningResources[skill].description,
      resource: learningResources[skill].resource,
    }));
}