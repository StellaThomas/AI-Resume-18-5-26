// export const calculateATS = (skills: string[]) => {
//   const maxSkills = 5;
//   const score = (skills.length / maxSkills) * 100;
//   return Math.round(score);
// };





















// export const calculateATS = (skills: string[] = []) => {

//   /* =========================
//      Remove Duplicate Skills
//   ========================== */

//   const uniqueSkills = [...new Set(skills.map(s => s.toLowerCase()))];

//   /* =========================
//      Expected Skill Count
//   ========================== */

//   const maxSkills = 10;

//   /* =========================
//      Skill Score
//   ========================== */

//   let skillScore = (uniqueSkills.length / maxSkills) * 100;

//   /* =========================
//      Clamp Score (0–100)
//   ========================== */

//   if (skillScore > 100) skillScore = 100;

//   if (skillScore < 0) skillScore = 0;

//   /* =========================
//      Final ATS Score
//   ========================== */

//   return Math.round(skillScore);

// };



















import openai from "../config/openai";

/* ================================
   ATS Breakdown Algorithm
================================ */

export const calculateATSBreakdown = (
  resumeText: string,
  skills: string[]
) => {

  const text = resumeText.toLowerCase();

  /* ================================
     Skills Score (Max 40)
  ================================= */

  const skillsScore = Math.min(skills.length * 4, 40);

  /* ================================
     Experience Score (Max 25)
  ================================= */

  let experienceScore = 0;

  if (text.includes("experience")) experienceScore += 10;

  if (text.includes("years")) experienceScore += 10;

  if (
    text.includes("developer") ||
    text.includes("engineer") ||
    text.includes("intern")
  ) {
    experienceScore += 5;
  }

  experienceScore = Math.min(experienceScore, 25);

  /* ================================
     Projects Score (Max 15)
  ================================= */

  let projectScore = 0;

  if (text.includes("project")) projectScore += 10;

  if (text.includes("github") || text.includes("portfolio"))
    projectScore += 5;

  projectScore = Math.min(projectScore, 15);

  /* ================================
     Education Score (Max 10)
  ================================= */

  let educationScore = 0;

  if (
    text.includes("bachelor") ||
    text.includes("master") ||
    text.includes("degree") ||
    text.includes("b.tech") ||
    text.includes("m.tech")
  ) {
    educationScore = 10;
  }

  /* ================================
     Formatting Score (Max 10)
  ================================= */

  let formattingScore = 0;

  if (text.includes("skills")) formattingScore += 3;

  if (text.includes("education")) formattingScore += 3;

  if (text.includes("experience")) formattingScore += 4;

  formattingScore = Math.min(formattingScore, 10);

  /* ================================
     Final ATS Score
  ================================= */

  const atsScore =
    skillsScore +
    experienceScore +
    projectScore +
    educationScore +
    formattingScore;

  return {
    atsScore: Math.min(atsScore, 100),

    breakdown: {
      skills: skillsScore,
      experience: experienceScore,
      projects: projectScore,
      education: educationScore,
      formatting: formattingScore
    }
  };

};

/* ================================
   Generate AI Suggestions
================================ */

export const generateSuggestions = async (
  resumeText: string
): Promise<string[]> => {

  try {

    if (!resumeText || resumeText.trim().length === 0) {
      throw new Error("Resume text is empty");
    }

    const response = await openai.chat.completions.create({

      model: "llama-3.3-70b-versatile",

      messages: [

        {
          role: "system",
          content:
            "You are an expert HR recruiter who analyzes resumes and provides improvement suggestions."
        },

        {
          role: "user",
          content: `
Analyze this resume.

Return ONLY JSON array.

Rules:
- Maximum 5 suggestions
- Suggestions must be UNIQUE
- Short professional sentences

Example:
[
"Add measurable achievements",
"Improve professional summary"
]

Resume:
${resumeText}
`
        }

      ],

      temperature: 0.4,
      max_tokens: 300

    });

    const content =
      response?.choices?.[0]?.message?.content || "[]";

    let suggestions: string[] = [];

    try {

      suggestions = JSON.parse(content);

    } catch {

      suggestions = content
        .split("\n")
        .map((s) =>
          s.replace(/^[-•\d.]/, "").trim()
        )
        .filter(Boolean);

    }

    /* Remove duplicates */

    suggestions = [
      ...new Set(suggestions.map((s) => s.trim()))
    ].slice(0, 5);

    return suggestions;

  } catch (error: any) {

    console.error("AI Suggestion Error:", error.message);

    throw new Error("AI analysis failed");

  }

};