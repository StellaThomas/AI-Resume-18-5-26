



// import express from "express";
// import multer from "multer";

// import {
//   uploadResume,
//   createResume
// } from "../controllers/resume.controller";

// const router = express.Router();

// /* ================================
//    Multer Storage
// ================================ */

// const storage = multer.memoryStorage();

// const upload = multer({
//   storage,
//   limits: {
//     fileSize: 5 * 1024 * 1024
//   },
//   fileFilter: (req, file, cb) => {

//     if (file.mimetype === "application/pdf") {
//       cb(null, true);
//     } else {
//       cb(new Error("Only PDF files are allowed"));
//     }

//   }
// });

// /* ================================
//    Routes
// ================================ */

// router.post(
//   "/upload",
//   upload.single("resume"),
//   uploadResume
// );

// router.post(
//   "/create",
//   createResume
// );

// export default router;



















import express from "express";
import multer from "multer";

import {
  uploadResume,
  createResume,
  generateResume   // ✅ ADD THIS
} from "../controllers/resume.controller";

const router = express.Router();

/* ================================
   Multer Storage
================================ */

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  }
});

/* ================================
   Routes
================================ */

/* ✅ Upload Resume (PDF) */
router.post(
  "/upload",
  upload.single("resume"),
  uploadResume
);

/* ✅ Create Resume (Manual) */
router.post(
  "/create",
  createResume
);

/* ✅ AI Resume Generator (NEW 🔥) */
router.post(
  "/generate",
  generateResume
);

export default router;
















