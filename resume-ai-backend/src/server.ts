// import dotenv from "dotenv";
// dotenv.config({ path: "./.env" }); // MUST be first

// import express, { Application, Request, Response } from "express";
// import cors from "cors";
// import resumeRoutes from "./routes/resume.routes";
// import authRoutes from "./routes/auth.routes";   // ✅ NEW
// import connectDB from "./config/db";

// // ==============================
// // Validate Environment Variables
// // ==============================
// if (!process.env.MONGO_URI) {
//   console.error("❌ MONGO_URI is missing in .env");
//   process.exit(1);
// }

// if (!process.env.OPENAI_API_KEY) {
//   console.error("❌ OPENAI_API_KEY is missing in .env");
//   process.exit(1);
// }

// if (!process.env.JWT_SECRET) {
//   console.error("❌ JWT_SECRET is missing in .env");
//   process.exit(1);
// }

// // ==============================
// // Initialize Express App
// // ==============================
// const app: Application = express();
// const PORT = process.env.PORT || 5000;

// // ==============================
// // Middleware
// // ==============================
// app.use(
//   cors({
//     origin: "http://localhost:3000",
//     credentials: true,
//   })
// );

// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // ==============================
// // Connect Database
// // ==============================
// connectDB();

// // ==============================
// // Routes
// // ==============================
// app.use("/api/auth", authRoutes);      // ✅ NEW
// app.use("/api/resume", resumeRoutes);

// // Health check route
// app.get("/", (req: Request, res: Response) => {
//   res.send("✅ Resume AI Backend Running");
// });

// // ==============================
// // Global Error Handler
// // ==============================
// app.use(
//   (err: any, req: Request, res: Response, next: any) => {
//     console.error("Server Error:", err.stack);
//     res.status(500).json({
//       message: "Something went wrong!",
//     });
//   }
// );

// // ==============================
// // Start Server
// // ==============================
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT}`);
// });





























// import dotenv from "dotenv";
// dotenv.config();

// import express, { Application, Request, Response, NextFunction } from "express";
// import cors from "cors";

// import resumeRoutes from "./routes/resume.routes";
// import authRoutes from "./routes/auth.routes";

// import connectDB from "./config/db";
// import openai from "./config/openai";

// /* =====================================================
//    Validate Environment Variables
// ===================================================== */

// if (!process.env.MONGO_URI) {
//   console.error("❌ MONGO_URI is missing in .env");
//   process.exit(1);
// }

// if (!process.env.GROQ_API_KEY) {
//   console.error("❌ GROQ_API_KEY is missing in .env");
//   process.exit(1);
// }

// if (!process.env.JWT_SECRET) {
//   console.error("❌ JWT_SECRET is missing in .env");
//   process.exit(1);
// }

// console.log(
//   "🔑 Groq API Key Loaded:",
//   process.env.GROQ_API_KEY ? "YES" : "NO"
// );

// /* =====================================================
//    Initialize Express App
// ===================================================== */

// const app: Application = express();
// const PORT = process.env.PORT || 5000;

// /* =====================================================
//    Middleware
// ===================================================== */

// app.use(
//   cors({
//     origin: "http://localhost:3000",
//     credentials: true,
//   })
// );

// app.use(express.json({ limit: "10mb" }));
// app.use(express.urlencoded({ extended: true }));

// /* =====================================================
//    Routes
// ===================================================== */

// app.use("/api/auth", authRoutes);
// app.use("/api/resume", resumeRoutes);

// /* =====================================================
//    Health Check
// ===================================================== */

// app.get("/", (req: Request, res: Response) => {
//   res.status(200).send("✅ Resume AI Backend Running");
// });

// /* =====================================================
//    AI Test Route (Groq)
// ===================================================== */

// app.get("/test-ai", async (req: Request, res: Response) => {
//   try {

//     const response = await openai.chat.completions.create({
//       model: "llama3-70b-8192",
//       messages: [
//         {
//           role: "user",
//           content: "Say hello from Groq AI"
//         }
//       ]
//     });

//     res.json({
//       success: true,
//       message: response.choices[0].message.content
//     });

//   } catch (error) {

//     console.error("❌ AI Test Failed:", error);

//     res.status(500).json({
//       success: false,
//       message: "AI test failed"
//     });

//   }
// });

// /* =====================================================
//    Global Error Handler
// ===================================================== */

// app.use(
//   (err: any, req: Request, res: Response, next: NextFunction) => {

//     console.error("🔥 Server Error:", err);

//     res.status(err.status || 500).json({
//       success: false,
//       message: err.message || "Something went wrong!"
//     });

//   }
// );

// /* =====================================================
//    Start Server
// ===================================================== */

// const startServer = async () => {

//   try {

//     await connectDB();

//     app.listen(PORT, () => {
//       console.log(`🚀 Server running on port ${PORT}`);
//       console.log(`🌐 http://localhost:${PORT}`);
//     });

//   } catch (error) {

//     console.error("❌ Failed to start server:", error);
//     process.exit(1);

//   }

// };

// startServer();






























import dotenv from "dotenv";
dotenv.config();

import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";

import resumeRoutes from "./routes/resume.routes";
import authRoutes from "./routes/auth.routes";

import connectDB from "./config/db";
import openai from "./config/openai";
import profileRoutes from "./routes/profile.routes";


/* =====================================================
   Validate Environment Variables
===================================================== */

if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI is missing in .env");
  process.exit(1);
}

if (!process.env.GROQ_API_KEY) {
  console.error("❌ GROQ_API_KEY is missing in .env");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error("❌ JWT_SECRET is missing in .env");
  process.exit(1);
}

/* =====================================================
   Initialize Express App
===================================================== */

const app: Application = express();
const PORT = process.env.PORT || 5000;

/* =====================================================
   Middleware  ✅ FIXED HERE
===================================================== */

app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:3001"], // ✅ FIX
    credentials: true,
  })
);

// 👉 OR quick fix:
// app.use(cors());

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

/* =====================================================
   Routes
===================================================== */

app.use("/api/auth", authRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/profile", profileRoutes);

/* =====================================================
   Health Check
===================================================== */

app.get("/", (req: Request, res: Response) => {
  res.status(200).send("✅ Resume AI Backend Running");
});

/* =====================================================
   AI Test Route
===================================================== */

app.get("/test-ai", async (req: Request, res: Response) => {
  try {
    const response = await openai.chat.completions.create({
      model: "llama3-70b-8192",
      messages: [
        {
          role: "user",
          content: "Say hello from Groq AI",
        },
      ],
    });

    res.json({
      success: true,
      message: response.choices[0].message.content,
    });
  } catch (error) {
    console.error("❌ AI Test Failed:", error);

    res.status(500).json({
      success: false,
      message: "AI test failed",
    });
  }
});

/* =====================================================
   Global Error Handler
===================================================== */

app.use(
  (err: any, req: Request, res: Response, next: NextFunction) => {
    console.error("🔥 Server Error:", err);

    res.status(err.status || 500).json({
      success: false,
      message: err.message || "Something went wrong!",
    });
  }
);

/* =====================================================
   Start Server
===================================================== */

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌐 http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();