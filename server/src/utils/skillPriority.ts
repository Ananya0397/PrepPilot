export function calculateSkillPriority(
  jobMatches: any[]
) {
  const skillMap: Record<
    string,
    {
      count: number;
      roles: string[];
    }
  > = {};

  // Collect missing skills from all job roles
  jobMatches.forEach((job) => {

    job.missingSkills.forEach(
      (skill: string) => {

        if (!skillMap[skill]) {

          skillMap[skill] = {
            count: 0,
            roles: [],
          };

        }

        skillMap[skill].count++;

        if (!skillMap[skill].roles.includes(job.role)) {
          skillMap[skill].roles.push(job.role);
        }

      }
    );

  });


  // Convert into priority list
  const priorityList = Object.entries(
    skillMap
  ).map(([skill, data]) => {

    let priority = "LOW";

    if (data.count >= 2) {
      priority = "HIGH";
    } else if (data.count === 1) {
      priority = "MEDIUM";
    }

    return {
      skill,
      priority,
      roles: data.roles,
      roleCount: data.count,
    };

  });


  // HIGH → MEDIUM → LOW
  const priorityOrder: Record<
    string,
    number
  > = {
    HIGH: 1,
    MEDIUM: 2,
    LOW: 3,
  };

  priorityList.sort(
    (a, b) =>
      priorityOrder[a.priority] -
      priorityOrder[b.priority]
  );


  return priorityList;
}