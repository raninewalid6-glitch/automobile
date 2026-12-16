import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/auth.js";
import { listApplications, reviewApplication } from "../controllers/sellerApplications.controller.js";

const router = Router();

router.use(requireAuth, requireRole("SUPERADMIN", "OWNER", "MANAGER"));

router.get("/", listApplications);
router.patch("/:id", reviewApplication);

export default router;
