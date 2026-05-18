import openai from "../config/openai";

/* =========================================================
   AI Job Match Function (Production Ready)
========================================================= */
export const getJobMatchesAI = async (
  resumeSkills: string[],
  jobs: any[]
) => {

  try {

    /* ===============================
       Optimize skills (performance)
    =============================== */
    const resumeSkillsLower = resumeSkills.map(s => s.toLowerCase());

    const response = await openai.chat.completions.create({

      model: "llama-3.3-70b-versatile",

      messages: [
        {
          role: "system",
          content:
            "You are an intelligent Job Matching AI like LinkedIn. Always return valid JSON only."
        },
        {
          role: "user",
          content: `
Compare resume skills with job requirements and calculate match score.

Rules:
- Match score must be between 0-100
- Identify matched skills
- Identify missing skills
- Give short reason

Resume Skills:
${JSON.stringify(resumeSkills)}

Jobs:
${JSON.stringify(jobs)}

Return ONLY JSON:
[
 {
   "title": string,
   "company": string,
   "matchScore": number,
   "matchedSkills": string[],
   "missingSkills": string[],
   "reason": string
 }
]
`
        }
      ],

      temperature: 0.2
    });

    const content =
      response?.choices?.[0]?.message?.content || "[]";

    /* ===============================
       Safe JSON Parsing
    =============================== */

    let parsedData: any[] = [];

    try {

      const jsonMatch = content.match(/\[[\s\S]*\]/);

      parsedData = jsonMatch
        ? JSON.parse(jsonMatch[0])
        : JSON.parse(content);

    } catch (parseError) {

      console.error("JSON Parse Error:", parseError);

      parsedData = [];
    }

    /* ===============================
       Normalize AI response
    =============================== */
    if (parsedData.length > 0) {

    parsedData = parsedData.map((aiJob: any, index: number) => {
  const originalJob = jobs[index] || {};

  return {
    ...originalJob, // 🔥 KEEP original job (applyLink, location etc.)
    ...aiJob,       // 🔥 ADD AI fields
    matchScore: Number(aiJob.matchScore) || 0,
    matchedSkills: Array.isArray(aiJob.matchedSkills) ? aiJob.matchedSkills : [],
    missingSkills: Array.isArray(aiJob.missingSkills) ? aiJob.missingSkills : []
  };
});

      /* ===============================
         Sort best matches first
      =============================== */
      parsedData.sort((a, b) => b.matchScore - a.matchScore);

      return parsedData;
    }

    /* ===============================
       Fallback (if AI fails)
    =============================== */

    return jobs.map((job: any) => {

      const jobSkills = Array.isArray(job.skills) ? job.skills : [];

      const matchedSkills = jobSkills.filter((skill: string) =>
        resumeSkillsLower.includes(skill.toLowerCase())
      );

      const missingSkills = jobSkills.filter(
        (skill: string) =>
          !resumeSkillsLower.includes(skill.toLowerCase())
      );

      const matchScore = Math.round(
        (matchedSkills.length / (jobSkills.length || 1)) * 100
      );

    return {
  ...job, // 🔥 IMPORTANT
  matchScore,
  matchedSkills,
  missingSkills,
  reason:
    matchScore > 70
      ? "Strong match for this role"
      : "Some key skills are missing"
};
    });

  } catch (error) {

    console.error("Job Match AI Error:", error);

    return [];
  }
};