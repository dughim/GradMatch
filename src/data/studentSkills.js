export const skillProficiencyLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export function normalizeStudentSkills(skills = []) {
  if (!Array.isArray(skills)) return [];
  return skills
    .map((skill) => (typeof skill === 'string'
      ? { name: skill.trim(), proficiency: 'Beginner' }
      : {
        name: String(skill?.name || '').trim(),
        proficiency: skillProficiencyLevels.includes(skill?.proficiency)
          ? skill.proficiency
          : 'Beginner',
      }))
    .filter((skill) => skill.name);
}

export function getSkillNames(skills = []) {
  return normalizeStudentSkills(skills).map(({ name }) => name);
}

export function getSkillSummary(skills = []) {
  return normalizeStudentSkills(skills)
    .map(({ name, proficiency }) => `${name} (${proficiency})`)
    .join(' · ');
}
