export const extractSkills = (text: string) => {
  const skills = ["React", "Node.js", "MongoDB", "Next.js", "Python"];
  return skills.filter(skill =>
    text.toLowerCase().includes(skill.toLowerCase())
  );
};