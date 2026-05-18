import { Buffer } from "buffer";

// 👇 IMPORTANT FIX for CommonJS module
const pdfParse = require("pdf-parse");

export const parsePDF = async (buffer: Buffer): Promise<string> => {
  try {
    if (!buffer) {
      throw new Error("No file buffer provided");
    }

    const data = await pdfParse(buffer);

    if (!data || !data.text) {
      throw new Error("No text found in PDF");
    }

    return data.text.trim();

  } catch (error: any) {
    console.error("PDF Parsing Error:", error.message);
    throw new Error("Failed to parse PDF");
  }
};