// import { Request, Response } from "express";
// import Resume from "../models/Resume";
// import openai from "../config/openai";
// import pdfParse from "pdf-parse";
// import axios from "axios";

// import { calculateATSBreakdown } from "../services/ats.service";

// import { fetchJobsFromAPI } from "../services/jobApi.service";
// import { getJobMatchesAI } from "../services/jobMatchAI.service";

// /* =========================================================
//    Fetch Jobs from RapidAPI (JSearch)
// ========================================================= */

// /* =========================================================
//    Upload & Analyze Resume
// ========================================================= */

// export const uploadResume = async (
//   req: Request & { file?: Express.Multer.File },
//   res: Response
// ): Promise<Response> => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         message: "No resume file uploaded"
//       });
//     }

//     const buffer = req.file.buffer;
//     let resumeText = "";

//     /* ===============================
//        Extract PDF Text
//     =============================== */
//     try {
//       const parser = (pdfParse as any).default || pdfParse;
//       const data = await parser(buffer);

//       resumeText = data?.text?.trim() || "";
//       if (!resumeText) throw new Error();
//     } catch {
//       return res.status(400).json({
//         message: "Failed to read PDF"
//       });
//     }

//     /* ===============================
//        Validate Resume
//     =============================== */
//     const text = resumeText.toLowerCase();

//     const isResume = [
//       "experience",
//       "education",
//       "skills",
//       "project",
//       "developer",
//       "engineer",
//       "work"
//     ].some((k) => text.includes(k));

//     if (!isResume) {
//       return res.status(400).json({
//         message: "Invalid resume",
//         atsScore: 0,
//         analysisParsed: {
//           skills: [],
//           suggestions: ["Upload proper resume"],
//           jobs: []
//         }
//       });
//     }

//     /* ===============================
//        AI ANALYSIS
//     =============================== */
//     let parsedResult: any = {};

//     try {
//       const aiResponse = await openai.chat.completions.create({
//         model: "llama-3.3-70b-versatile",
//         messages: [
//           {
//             role: "system",
//           content: `
// You are an advanced ATS Resume Analyzer.

// Analyze the resume and return STRICT JSON only:

// {
//   "skills": ["list of all technical skills"],
//   "suggestions": ["list of improvement suggestions"]
// }

// Rules:
// - Extract ALL skills (frontend, backend, database, tools, frameworks, languages)
// - Do NOT miss any skills
// - Suggestions must NOT be empty
// - Suggestions must be meaningful and based on resume content
// - Do NOT return anything outside JSON
// - Do NOT include explanation or text outside JSON

// Resume:
// ${resumeText}
// `
//           },
//           {
//             role: "user",
//             content: resumeText
//           }
//         ]
//       });

//       const content =
//         aiResponse?.choices?.[0]?.message?.content || "{}";

//       const jsonMatch = content.match(/\{[\s\S]*\}/);

//       parsedResult = jsonMatch
//         ? JSON.parse(jsonMatch[0])
//         : {};
//     } catch {
//       parsedResult = {};
//     }

//     /* ===============================
//        AI RETRY
//     =============================== */
//     if (!parsedResult.skills || parsedResult.skills.length < 5) {
//       try {
//         const retry = await openai.chat.completions.create({
//           model: "llama-3.3-70b-versatile",
//           messages: [
//             {
//               role: "system",
//              content: `
// You failed to extract properly.

// Re-analyze the resume carefully.

// Return STRICT JSON:

// {
//   "skills": ["ALL skills"],
//   "suggestions": ["detailed suggestions"]
// }

// Rules:
// - Do NOT return empty skills
// - Do NOT return empty suggestions
// - Extract everything properly
// - JSON only

// Resume:
// ${resumeText}
// `
//             },
//             {
//               role: "user",
//               content: resumeText
//             }
//           ]
//         });

//         const content =
//           retry?.choices?.[0]?.message?.content || "{}";

//         const match = content.match(/\{[\s\S]*\}/);

//         if (match) parsedResult = JSON.parse(match[0]);
//       } catch {}
//     }




    

//     /* ===============================
//        SAFETY
//     =============================== */
//     if (!Array.isArray(parsedResult.skills))
//       parsedResult.skills = [];

//     console.log("🔥 FINAL SKILLS:", parsedResult.skills);

// if (parsedResult.skills.length === 0) {
//   console.log("⚠️ No skills extracted by AI");
// }

//     if (!Array.isArray(parsedResult.suggestions))
//       parsedResult.suggestions = [];

//     /* ===============================
//        ATS SCORE
//     =============================== */
//     const atsData = calculateATSBreakdown(
//       resumeText,
//       parsedResult.skills
//     );

//     /* ===============================
//        JOBS
//     =============================== */
//  let jobs: any[] = [];

// try {
//   let query = "developer"; // safe fallback (not role-specific)

//   // 🔥 AI GENERATED QUERY (DYNAMIC)
//   try {
//     if (parsedResult.skills.length > 0) {
//       const aiQuery = await openai.chat.completions.create({
//         model: "llama-3.3-70b-versatile",
//         messages: [
//           {
//             role: "system",
//             content: `
// Generate a SHORT job search query based on given skills.

// Rules:
// - Max 3 words
// - Must be job role (e.g. React Developer, Data Analyst)
// - No explanation, only text
// `
//           },
//           {
//             role: "user",
//             content: parsedResult.skills.join(", ")
//           }
//         ]
//       });

//       query =
//         aiQuery?.choices?.[0]?.message?.content?.trim() ||
//         "developer";

//       // ✅ limit words (important)
//       query = query.split(" ").slice(0, 3).join(" ");
//     }
//   } catch (err) {
//     console.log("⚠️ AI Query Error, using fallback");
//     query = "developer";
//   }

//   console.log("🔥 AI QUERY:", query);

//   // 🔥 FETCH JOBS
//   const apiJobs = await fetchJobsFromAPI(query);

//   console.log("🔥 API JOBS FULL:", apiJobs);

//   // ✅ SAFE CHECK
//   if (!Array.isArray(apiJobs) || apiJobs.length === 0) {
//     console.log("❌ No jobs from API");
//     jobs = [];
//   } else {
//     // 🔥 FORMAT JOBS
//     const formattedJobs = apiJobs.slice(0, 5).map((job: any) => ({
//       title: job.job_title || "Unknown Role",
//       company: job.employer_name || "Unknown Company",
//       location: job.job_city || job.job_country || "India",
//       jobType: job.job_employment_type || "Full-time",
//       applyLink: job.job_apply_link || "",
//       skills:
//         (job.job_description || "")
//           .match(/react|node|javascript|python|mongodb|sql|html|css|angular|next/gi) || []
//     }));

//     console.log("🔥 FORMATTED JOBS:", formattedJobs);

//     // 🔥 AI MATCHING
//     jobs = await getJobMatchesAI(parsedResult.skills, formattedJobs);

//     console.log("🔥 FINAL JOBS:", jobs);
//   }

// } catch (error) {
//   console.log("Job Match Error:", error);
// }

// // temporarily disable strict filter
// // jobs = jobs.filter((j) => j.matchScore > 30);

// jobs = jobs.filter((j) => j.matchScore >= 0);

//     return res.status(200).json({
//       message: "Success",
//       atsScore: atsData.atsScore,
//       breakdown: atsData.breakdown,
//       analysisParsed: {
//         ...parsedResult,
//         jobs
//       }
//     });
//   } catch {
//     return res.status(500).json({
//       message: "Server Error"
//     });
//   }
// };

// /* =========================================================
//    Create Resume
// ========================================================= */

// export const createResume = async (
//   req: Request,
//   res: Response
// ): Promise<Response> => {
//   try {
//     const { name, email, skills } = req.body;

//     if (!name || !email) {
//       return res.status(400).json({
//         message: "Name and Email required"
//       });
//     }

//     const data = await Resume.create({
//       name,
//       email,
//       skills
//     });

//     return res.status(200).json(data);
//   } catch {
//     return res.status(500).json({
//       message: "Error"
//     });
//   }
// };

// // export const generateResume = async (
// //   req: Request,
// //   res: Response
// // ): Promise<Response> => {
// //   try {
// //     const { prompt } = req.body;

// //     if (!prompt) {
// //       return res.status(400).json({
// //         message: "Prompt required"
// //       });
// //     }

// //     const aiResponse = await openai.chat.completions.create({
// //       model: "llama-3.3-70b-versatile",
// //       messages: [
// //         {
// //           role: "system",
// //          content: `
// // You are a professional resume builder.

// // Return ONLY valid JSON.

// // Extract ALL possible fields dynamically from input.

// // Do NOT limit to fixed fields.

// // Example (structure can vary):

// // {
// //   "name": "",
// //   "email": "",
// //   "phone": "",
// //   "summary": "",
// //   "skills": [],
// //   "projects": [],
// //   "experience": [],
// //   "education": [],
// //   "certifications": [],
// //   "achievements": [],
// //   "languages": [],
// //   "interests": []
// // }

// // Rules:
// // - Return ONLY JSON
// // - Do NOT add explanation
// // - Include everything from input
// // `
// //         },
// //         {
// //           role: "user",
// //           content: prompt
// //         }
// //       ]
// //     });



// //  const content =
// //   aiResponse?.choices?.[0]?.message?.content || "{}";

// // const jsonMatch = content.match(/\{[\s\S]*\}/);

// // let parsed: any = {};

// // try {
// //   const clean = content.trim();

// //   if (clean.startsWith("{")) {
// //     parsed = JSON.parse(clean);
// //   } else if (jsonMatch && jsonMatch[0]) {
// //     parsed = JSON.parse(jsonMatch[0]);
// //   } else {
// //     parsed = {};
// //   }
// // } catch (err) {
// //   console.log("❌ JSON Parse Error:", err);
// //   parsed = {};
// // }

// // // ✅ ADD THIS HERE
// // if (Object.keys(parsed).length === 0) {
// //   parsed = {
// //     name: "Your Name",
// //     summary: "No data generated"
// //   };
// // }

// // // fallback
// // if (!parsed.name) parsed.name = "Your Name";
// // if (!parsed.summary) parsed.summary = "";

// // // ensure arrays
// // const ensureArray = (val: any) =>
// //   Array.isArray(val) ? val : val ? [val] : [];

// // parsed.skills = ensureArray(parsed.skills);
// // parsed.projects = ensureArray(parsed.projects);
// // parsed.experience = ensureArray(parsed.experience);
// // parsed.education = ensureArray(parsed.education);
// // parsed.certifications = ensureArray(parsed.certifications);
// // parsed.achievements = ensureArray(parsed.achievements);
// // parsed.languages = ensureArray(parsed.languages);
// // parsed.interests = ensureArray(parsed.interests);

// // // debug
// // console.log("🔥 AI RAW:", content);
// // console.log("🔥 FINAL PARSED:", parsed);


// // /* ================================
// //    AI RETRY LOGIC (ADD THIS)
// // ================================ */

// // const requiredFields = [
// //   "summary",
// //   "skills",
// //   "experience",
// //   "projects",
// //   "education"
// // ];

// // const missingFields = requiredFields.filter(
// //   (field) =>
// //     !parsed[field] ||
// //     (Array.isArray(parsed[field]) && parsed[field].length === 0)
// // );

// // console.log("🧠 Missing Fields:", missingFields);

// // if (missingFields.length > 0) {
// //   try {
// //     const retryResponse = await openai.chat.completions.create({
// //       model: "llama-3.3-70b-versatile",
// //       messages: [
// //         {
// //           role: "system",
// //           content: `
// // The resume is missing these fields: ${missingFields.join(", ")}

// // Generate ONLY these missing fields in JSON format.

// // Return JSON only like:
// // {
// //   "education": [],
// //   "experience": []
// // }

// // Do NOT include extra text.
// //           `
// //         },
// //         {
// //           role: "user",
// //           content: prompt
// //         }
// //       ]
// //     });

// //     const retryContent =
// //       retryResponse?.choices?.[0]?.message?.content || "{}";

// //     const retryMatch = retryContent.match(/\{[\s\S]*\}/);

// //     let retryParsed: any = {};

// //     if (retryMatch) {
// //       retryParsed = JSON.parse(retryMatch[0]);
// //     }

// //     // 🔥 MERGE MISSING DATA
// //     missingFields.forEach((field) => {
// //       if (retryParsed[field]) {
// //         parsed[field] = retryParsed[field];
// //       }
// //     });

// //     console.log("✅ AFTER RETRY:", parsed);

// //   } catch (err) {
// //     console.log("⚠️ Retry failed:", err);
// //   }
// // }


// //     return res.status(200).json({
// //       message: "Resume Generated",
// //       resume: parsed
// //     });

// //   } catch (error) {
// //     console.log("Generate Resume Error:", error);

// //     return res.status(500).json({
// //       message: "Error generating resume"
// //     });
// //   }
// // };


// export const generateResume = async (
//   req: Request,
//   res: Response
// ): Promise<Response> => {
//   try {
//     const { prompt } = req.body;

//     if (!prompt) {
//       return res.status(400).json({
//         message: "Prompt required"
//       });
//     }

//     /* ================================
//        STEP 1: MAIN AI CALL (DYNAMIC)
//     ================================ */

//     const aiResponse = await openai.chat.completions.create({
//       model: "llama-3.3-70b-versatile",
//       messages: [
//         {
//           role: "system",
//           content: `
// You are a professional resume builder.

// Return ONLY JSON.

// IMPORTANT:
// - Extract ALL possible information dynamically
// - Do NOT restrict to fixed fields
// - Create fields based on input
// - Always include education if possible
// - If education missing, intelligently generate it

// Do NOT add explanation.
// Return only JSON.
// `
//         },
//         {
//           role: "user",
//           content: prompt
//         }
//       ]
//     });

//     const content =
//       aiResponse?.choices?.[0]?.message?.content || "{}";

//     let parsed: any = {};

//     try {
//       const match = content.match(/\{[\s\S]*\}/);
//       parsed = match ? JSON.parse(match[0]) : {};
//     } catch (err) {
//       console.log("❌ JSON Parse Error:", err);
//       parsed = {};
//     }

//     /* ================================
//        STEP 2: DYNAMIC SAFETY
//     ================================ */

//     // convert any object values to array if needed
//     Object.keys(parsed).forEach((key) => {
//       if (parsed[key] && !Array.isArray(parsed[key]) && typeof parsed[key] !== "string") {
//         parsed[key] = [parsed[key]];
//       }
//     });

//     /* ================================
//        STEP 3: CHECK EDUCATION (DYNAMIC)
//     ================================ */

//     const hasEducation = Object.keys(parsed).some((key) =>
//       key.toLowerCase().includes("education")
//     );

//     if (!hasEducation) {
//       console.log("⚠️ Education missing → AI retry");

//       const eduResponse = await openai.chat.completions.create({
//         model: "llama-3.3-70b-versatile",
//         messages: [
//           {
//             role: "system",
//             content: `
// Add an "education" field to the resume.

// Return JSON only:
// {
//   "education": [...]
// }

// Make it realistic based on input.
// `
//           },
//           {
//             role: "user",
//             content: prompt
//           }
//         ]
//       });

//       const eduContent =
//         eduResponse?.choices?.[0]?.message?.content || "{}";

//       try {
//         const match = eduContent.match(/\{[\s\S]*\}/);
//         const eduParsed = match ? JSON.parse(match[0]) : {};

//         parsed = {
//           ...parsed,
//           ...eduParsed
//         };
//       } catch {}
//     }

//     /* ================================
//        FINAL RESPONSE
//     ================================ */

//     console.log("🔥 FINAL DYNAMIC RESUME:", parsed);

//     return res.status(200).json({
//       message: "Resume Generated",
//       resume: parsed
//     });

//   } catch (error) {
//     console.log("❌ Generate Resume Error:", error);

//     return res.status(500).json({
//       message: "Error generating resume"
//     });
//   }
// };



































































import { Request, Response } from "express";
import Resume from "../models/Resume";
import openai from "../config/openai";
import pdfParse from "pdf-parse";
import axios from "axios";

import { calculateATSBreakdown } from "../services/ats.service";

import { fetchJobsFromAPI } from "../services/jobApi.service";
import { getJobMatchesAI } from "../services/jobMatchAI.service";

/* =========================================================
   Fetch Jobs from RapidAPI (JSearch)
========================================================= */

/* =========================================================
   Upload & Analyze Resume
========================================================= */

export const uploadResume = async (
  req: Request & { file?: Express.Multer.File },
  res: Response
): Promise<Response> => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No resume file uploaded"
      });
    }

    const buffer = req.file.buffer;
    let resumeText = "";

    /* ===============================
       Extract PDF Text
    =============================== */
    try {
      const parser = (pdfParse as any).default || pdfParse;
      const data = await parser(buffer);

      resumeText = data?.text?.trim() || "";
      if (!resumeText) throw new Error();
    } catch {
      return res.status(400).json({
        message: "Failed to read PDF"
      });
    }

    /* ===============================
       Validate Resume
    =============================== */
    const text = resumeText.toLowerCase();

    const isResume = [
      "experience",
      "education",
      "skills",
      "project",
      "developer",
      "engineer",
      "work"
    ].some((k) => text.includes(k));

    if (!isResume) {
      return res.status(400).json({
        message: "Invalid resume",
        atsScore: 0,
        analysisParsed: {
          skills: [],
          suggestions: ["Upload proper resume"],
          jobs: []
        }
      });
    }

    /* ===============================
       AI ANALYSIS
    =============================== */
    let parsedResult: any = {};

    try {
      const aiResponse = await openai.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
          content: `
You are an advanced ATS Resume Analyzer.

Analyze the resume and return STRICT JSON only:

{
  "skills": ["list of all technical skills"],
  "suggestions": ["list of improvement suggestions"]
}

Rules:
- Extract ALL skills (frontend, backend, database, tools, frameworks, languages)
- Do NOT miss any skills
- Suggestions must NOT be empty
- Suggestions must be meaningful and based on resume content
- Do NOT return anything outside JSON
- Do NOT include explanation or text outside JSON

Resume:
${resumeText}
`
          },
          {
            role: "user",
            content: resumeText
          }
        ]
      });

      const content =
        aiResponse?.choices?.[0]?.message?.content || "{}";

      const jsonMatch = content.match(/\{[\s\S]*\}/);

      parsedResult = jsonMatch
        ? JSON.parse(jsonMatch[0])
        : {};
    } catch {
      parsedResult = {};
    }

    /* ===============================
       AI RETRY
    =============================== */
    if (!parsedResult.skills || parsedResult.skills.length < 5) {
      try {
        const retry = await openai.chat.completions.create({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
             content: `
You failed to extract properly.

Re-analyze the resume carefully.

Return STRICT JSON:

{
  "skills": ["ALL skills"],
  "suggestions": ["detailed suggestions"]
}

Rules:
- Do NOT return empty skills
- Do NOT return empty suggestions
- Extract everything properly
- JSON only

Resume:
${resumeText}
`
            },
            {
              role: "user",
              content: resumeText
            }
          ]
        });

        const content =
          retry?.choices?.[0]?.message?.content || "{}";

        const match = content.match(/\{[\s\S]*\}/);

        if (match) parsedResult = JSON.parse(match[0]);
      } catch {}
    }




    

    /* ===============================
       SAFETY
    =============================== */
    if (!Array.isArray(parsedResult.skills))
      parsedResult.skills = [];

    console.log("🔥 FINAL SKILLS:", parsedResult.skills);

if (parsedResult.skills.length === 0) {
  console.log("⚠️ No skills extracted by AI");
}

    if (!Array.isArray(parsedResult.suggestions))
      parsedResult.suggestions = [];

    /* ===============================
       ATS SCORE
    =============================== */
    const atsData = calculateATSBreakdown(
      resumeText,
      parsedResult.skills
    );

    /* ===============================
       JOBS
    =============================== */
 let jobs: any[] = [];

try {
  let query = "developer"; // safe fallback (not role-specific)

  // 🔥 AI GENERATED QUERY (DYNAMIC)
  try {
    if (parsedResult.skills.length > 0) {
      const aiQuery = await openai.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `
Generate a SHORT job search query based on given skills.

Rules:
- Max 3 words
- Must be job role (e.g. React Developer, Data Analyst)
- No explanation, only text
`
          },
          {
            role: "user",
            content: parsedResult.skills.join(", ")
          }
        ]
      });

      query =
        aiQuery?.choices?.[0]?.message?.content?.trim() ||
        "developer";

      // ✅ limit words (important)
      query = query.split(" ").slice(0, 3).join(" ");
    }
  } catch (err) {
    console.log("⚠️ AI Query Error, using fallback");
    query = "developer";
  }

  console.log("🔥 AI QUERY:", query);

  // 🔥 FETCH JOBS
  const apiJobs = await fetchJobsFromAPI(query);

  console.log("🔥 API JOBS FULL:", apiJobs);

  // ✅ SAFE CHECK
  if (!Array.isArray(apiJobs) || apiJobs.length === 0) {
    console.log("❌ No jobs from API");
    jobs = [];
  } else {
    // 🔥 FORMAT JOBS
    const formattedJobs = apiJobs.map((job: any) => ({
      title: job.job_title || "Unknown Role",
      company: job.employer_name || "Unknown Company",
      location: job.job_city || job.job_country || "India",
      jobType: job.job_employment_type || "Full-time",
     applyLink:
  job.job_apply_link ||
  job.job_google_link ||
  job.job_publisher ||
  `https://www.google.com/search?q=${encodeURIComponent(job.job_title)}`,
      skills:
        (job.job_description || "")
          .match(/react|node|javascript|python|mongodb|sql|html|css|angular|next/gi) || []
    }));

    console.log("🔥 FORMATTED JOBS:", formattedJobs);

    // 🔥 AI MATCHING
    jobs = await getJobMatchesAI(parsedResult.skills, formattedJobs);

    console.log("🔥 FINAL JOBS:", jobs);
  }

} catch (error) {
  console.log("Job Match Error:", error);
}

// temporarily disable strict filter
// jobs = jobs.filter((j) => j.matchScore > 30);

jobs = jobs.filter((j) => j.matchScore >= 0);

    return res.status(200).json({
      message: "Success",
      atsScore: atsData.atsScore,
      breakdown: atsData.breakdown,
      analysisParsed: {
        ...parsedResult,
        jobs
      }
    });
  } catch {
    return res.status(500).json({
      message: "Server Error"
    });
  }
};

/* =========================================================
   Create Resume
========================================================= */

export const createResume = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { name, email, skills } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and Email required"
      });
    }

    const data = await Resume.create({
      name,
      email,
      skills
    });

    return res.status(200).json(data);
  } catch {
    return res.status(500).json({
      message: "Error"
    });
  }
};

// export const generateResume = async (
//   req: Request,
//   res: Response
// ): Promise<Response> => {
//   try {
//     const { prompt } = req.body;

//     if (!prompt) {
//       return res.status(400).json({
//         message: "Prompt required"
//       });
//     }

//     const aiResponse = await openai.chat.completions.create({
//       model: "llama-3.3-70b-versatile",
//       messages: [
//         {
//           role: "system",
//          content: `
// You are a professional resume builder.

// Return ONLY valid JSON.

// Extract ALL possible fields dynamically from input.

// Do NOT limit to fixed fields.

// Example (structure can vary):

// {
//   "name": "",
//   "email": "",
//   "phone": "",
//   "summary": "",
//   "skills": [],
//   "projects": [],
//   "experience": [],
//   "education": [],
//   "certifications": [],
//   "achievements": [],
//   "languages": [],
//   "interests": []
// }

// Rules:
// - Return ONLY JSON
// - Do NOT add explanation
// - Include everything from input
// `
//         },
//         {
//           role: "user",
//           content: prompt
//         }
//       ]
//     });



//  const content =
//   aiResponse?.choices?.[0]?.message?.content || "{}";

// const jsonMatch = content.match(/\{[\s\S]*\}/);

// let parsed: any = {};

// try {
//   const clean = content.trim();

//   if (clean.startsWith("{")) {
//     parsed = JSON.parse(clean);
//   } else if (jsonMatch && jsonMatch[0]) {
//     parsed = JSON.parse(jsonMatch[0]);
//   } else {
//     parsed = {};
//   }
// } catch (err) {
//   console.log("❌ JSON Parse Error:", err);
//   parsed = {};
// }

// // ✅ ADD THIS HERE
// if (Object.keys(parsed).length === 0) {
//   parsed = {
//     name: "Your Name",
//     summary: "No data generated"
//   };
// }

// // fallback
// if (!parsed.name) parsed.name = "Your Name";
// if (!parsed.summary) parsed.summary = "";

// // ensure arrays
// const ensureArray = (val: any) =>
//   Array.isArray(val) ? val : val ? [val] : [];

// parsed.skills = ensureArray(parsed.skills);
// parsed.projects = ensureArray(parsed.projects);
// parsed.experience = ensureArray(parsed.experience);
// parsed.education = ensureArray(parsed.education);
// parsed.certifications = ensureArray(parsed.certifications);
// parsed.achievements = ensureArray(parsed.achievements);
// parsed.languages = ensureArray(parsed.languages);
// parsed.interests = ensureArray(parsed.interests);

// // debug
// console.log("🔥 AI RAW:", content);
// console.log("🔥 FINAL PARSED:", parsed);


// /* ================================
//    AI RETRY LOGIC (ADD THIS)
// ================================ */

// const requiredFields = [
//   "summary",
//   "skills",
//   "experience",
//   "projects",
//   "education"
// ];

// const missingFields = requiredFields.filter(
//   (field) =>
//     !parsed[field] ||
//     (Array.isArray(parsed[field]) && parsed[field].length === 0)
// );

// console.log("🧠 Missing Fields:", missingFields);

// if (missingFields.length > 0) {
//   try {
//     const retryResponse = await openai.chat.completions.create({
//       model: "llama-3.3-70b-versatile",
//       messages: [
//         {
//           role: "system",
//           content: `
// The resume is missing these fields: ${missingFields.join(", ")}

// Generate ONLY these missing fields in JSON format.

// Return JSON only like:
// {
//   "education": [],
//   "experience": []
// }

// Do NOT include extra text.
//           `
//         },
//         {
//           role: "user",
//           content: prompt
//         }
//       ]
//     });

//     const retryContent =
//       retryResponse?.choices?.[0]?.message?.content || "{}";

//     const retryMatch = retryContent.match(/\{[\s\S]*\}/);

//     let retryParsed: any = {};

//     if (retryMatch) {
//       retryParsed = JSON.parse(retryMatch[0]);
//     }

//     // 🔥 MERGE MISSING DATA
//     missingFields.forEach((field) => {
//       if (retryParsed[field]) {
//         parsed[field] = retryParsed[field];
//       }
//     });

//     console.log("✅ AFTER RETRY:", parsed);

//   } catch (err) {
//     console.log("⚠️ Retry failed:", err);
//   }
// }


//     return res.status(200).json({
//       message: "Resume Generated",
//       resume: parsed
//     });

//   } catch (error) {
//     console.log("Generate Resume Error:", error);

//     return res.status(500).json({
//       message: "Error generating resume"
//     });
//   }
// };


export const generateResume = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({
        message: "Prompt required"
      });
    }

    /* ================================
       STEP 1: MAIN AI CALL (DYNAMIC)
    ================================ */

    const aiResponse = await openai.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: `
You are a professional resume builder.

Return ONLY JSON.

IMPORTANT:
- Extract ALL possible information dynamically
- Do NOT restrict to fixed fields
- Create fields based on input
- Always include education if possible
- If education missing, intelligently generate it

Do NOT add explanation.
Return only JSON.
`
        },
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const content =
      aiResponse?.choices?.[0]?.message?.content || "{}";

    let parsed: any = {};

    try {
      const match = content.match(/\{[\s\S]*\}/);
      parsed = match ? JSON.parse(match[0]) : {};
    } catch (err) {
      console.log("❌ JSON Parse Error:", err);
      parsed = {};
    }

    /* ================================
       STEP 2: DYNAMIC SAFETY
    ================================ */

    // convert any object values to array if needed
    Object.keys(parsed).forEach((key) => {
      if (parsed[key] && !Array.isArray(parsed[key]) && typeof parsed[key] !== "string") {
        parsed[key] = [parsed[key]];
      }
    });

    /* ================================
       STEP 3: CHECK EDUCATION (DYNAMIC)
    ================================ */

    const hasEducation = Object.keys(parsed).some((key) =>
      key.toLowerCase().includes("education")
    );

    if (!hasEducation) {
      console.log("⚠️ Education missing → AI retry");

      const eduResponse = await openai.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `
Add an "education" field to the resume.

Return JSON only:
{
  "education": [...]
}

Make it realistic based on input.
`
          },
          {
            role: "user",
            content: prompt
          }
        ]
      });

      const eduContent =
        eduResponse?.choices?.[0]?.message?.content || "{}";

      try {
        const match = eduContent.match(/\{[\s\S]*\}/);
        const eduParsed = match ? JSON.parse(match[0]) : {};

        parsed = {
          ...parsed,
          ...eduParsed
        };
      } catch {}
    }

    /* ================================
       FINAL RESPONSE
    ================================ */

    console.log("🔥 FINAL DYNAMIC RESUME:", parsed);

    return res.status(200).json({
      message: "Resume Generated",
      resume: parsed
    });

  } catch (error) {
    console.log("❌ Generate Resume Error:", error);

    return res.status(500).json({
      message: "Error generating resume"
    });
  }
};