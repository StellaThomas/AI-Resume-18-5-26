import OpenAI from "openai";

/**
 * Groq OpenAI-Compatible Client
 * This allows us to use Groq models like llama3
 */

const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY || "",   // Groq API Key
  baseURL: "https://api.groq.com/openai/v1" // Groq API endpoint
});

export default openai;