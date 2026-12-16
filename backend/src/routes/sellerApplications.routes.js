import { Router } from "express";
import { submitApplication, getApplicationStatus, subscribeAndPay } from "../controllers/sellerApplications.controller.js";

const router = Router();

router.post("/", submitApplication);
router.get("/:id", getApplicationStatus);
router.post("/:id/subscribe", subscribeAndPay);

export default router;
