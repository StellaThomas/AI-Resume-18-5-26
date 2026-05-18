import { Router, Request, Response } from "express";

const router = Router();

// Temporary in-memory storage (later MongoDB)
let profileData: any = {};

// ✅ GET PROFILE
router.get("/", (req: Request, res: Response) => {
  res.json(profileData);
});

// ✅ SAVE PROFILE
router.post("/", (req: Request, res: Response) => {
  profileData = req.body;

  res.json({
    message: "Profile saved successfully",
    data: profileData,
  });
});

export default router;