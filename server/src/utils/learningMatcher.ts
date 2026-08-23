import { learningResources } from "./learningResources";

export function getLearningRecommendations(
  missingSkills: string[],
  skillPriorities: any[] = []
) {
  const priorityMap: Record<string, number> = {
    HIGH: 1,
    MEDIUM: 2,
    LOW: 3,
  };

  return missingSkills
    .filter((skill) => learningResources[skill])
    .map((skill) => {

      const priorityData =
        skillPriorities.find(
          (item) => item.skill === skill
        );

      return {
        skill,
        description:
          learningResources[skill].description,
        resource:
          learningResources[skill].resource,
        priority:
          priorityData?.priority || "LOW",
        roles:
          priorityData?.roles || [],
        roleCount:
          priorityData?.roleCount || 0,
      };

    })
    .sort(
      (a, b) =>
        priorityMap[a.priority] -
        priorityMap[b.priority]
    );
}