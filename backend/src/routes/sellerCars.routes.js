import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import {
  sellerListCars,
  sellerGetCar,
  sellerCreateCar,
  sellerUpdateCar,
  sellerDeleteCar,
} from "../controllers/sellerCars.controller.js";
import { uploadMiddleware, uploadImages } from "../controllers/uploads.controller.js";

const router = Router();

router.use(requireAuth, requireRole("OWNER"));

router.get("/cars", sellerListCars);
router.get("/cars/:id", sellerGetCar);
router.post("/cars", sellerCreateCar);
router.put("/cars/:id", sellerUpdateCar);
router.delete("/cars/:id", sellerDeleteCar);
router.post("/uploads", uploadMiddleware, uploadImages);

export default router;
