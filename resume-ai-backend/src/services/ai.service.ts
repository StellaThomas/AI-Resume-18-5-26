// import openai from "../config/openai";

// /**
//  * Generate resume improvement suggestions using Groq AI
//  */

// export const generateSuggestions = async (
//   resumeText: string
// ): Promise<string> => {

//   try {

//     if (!resumeText || resumeText.trim().length === 0) {
//       throw new Error("Resume text is empty");
//     }

//     const response = await openai.chat.completions.create({
//       model: "llama3-70b-8192",

//       messages: [
//         {
//           role: "system",
//           content:
//             "You are an expert HR recruiter who analyzes resumes and provides professional improvement suggestions."
//         },
//         {
//           role: "user",
//           content: `
// Analyze the following resume and provide clear improvement suggestions.

// Resume:
// ${resumeText}

// Return suggestions in bullet points.
// `
//         }
//       ],

//       temperature: 0.5,
//       max_tokens: 500
//     });

//     const suggestions =
//       response?.choices?.[0]?.message?.content || "No suggestions generated.";

//     return suggestions;

//   } catch (error: any) {

//     console.error("AI Suggestion Error:", error.message);

//     throw new Error("AI analysis failed");

//   }
// };




























import openai from "../config/openai";

/**
 * Generate resume improvement suggestions using Groq AI
 */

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
Analyze the following resume and return ONLY JSON.

Rules:
- Suggestions must be UNIQUE
- Maximum 5 suggestions
- Return array format

Example:
["Improve summary", "Add measurable achievements"]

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

      /* fallback parsing */

      suggestions = content
        .split("\n")
        .map((s) => s.replace(/^[-•\d.]/, "").trim())
        .filter(Boolean);

    }

    /* remove duplicates */

    suggestions = [...new Set(suggestions.map((s) => s.trim()))].slice(0, 5);

    return suggestions;

  } catch (error: any) {

    console.error("AI Suggestion Error:", error.message);

    throw new Error("AI analysis failed");

  }

};
















