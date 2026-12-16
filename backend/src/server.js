import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import carsRoutes from "./routes/cars.routes.js";
import adminCarsRoutes from "./routes/adminCars.routes.js";
import bookingsRoutes from "./routes/bookings.routes.js";
import adminBookingsRoutes from "./routes/adminBookings.routes.js";
import adminStatsRoutes from "./routes/adminStats.routes.js";
import adminOwnersRoutes from "./routes/adminOwners.routes.js";
import purchasesRoutes from "./routes/purchases.routes.js";
import adminPurchasesRoutes from "./routes/adminPurchases.routes.js";
import adminPaymentsRoutes from "./routes/adminPayments.routes.js";
import adminReceiptsRoutes from "./routes/adminReceipts.routes.js";
import adminUploadsRoutes from "./routes/adminUploads.routes.js";
import sellerApplicationsRoutes from "./routes/sellerApplications.routes.js";
import adminSellerApplicationsRoutes from "./routes/adminSellerApplications.routes.js";
import sellerRoutes from "./routes/sellerCars.routes.js";
import { serveImage } from "./controllers/uploads.controller.js";
import { query } from "./config/db.js";

const app = express();

// Derrière le proxy de Render, permet de connaître le vrai protocole (https)
app.set("trust proxy", 1);

// Crée la table des photos uploadées si elle n'existe pas encore
query(`CREATE TABLE IF NOT EXISTS images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  data bytea NOT NULL,
  mime_type text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
)`).catch((err) => console.error("Migration table images :", err.message));

query(`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'application_status') THEN CREATE TYPE application_status AS ENUM ('PENDING','APPROVED','REJECTED'); END IF; END $$`).catch(() => {});
query(`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'seller_plan') THEN CREATE TYPE seller_plan AS ENUM ('BASIC','STANDARD','PREMIUM','ENTERPRISE'); END IF; END $$`).catch(() => {});
query(`CREATE TABLE IF NOT EXISTS seller_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  business_name text NOT NULL,
  business_type text NOT NULL,
  city text,
  address text,
  description text,
  plan seller_plan NOT NULL DEFAULT 'BASIC',
  status application_status NOT NULL DEFAULT 'PENDING',
  admin_note text,
  reviewed_at timestamptz,
  user_id uuid REFERENCES users(id),
  paid boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
)`).catch((err) => console.error("Migration table seller_applications :", err.message));

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin(origin, callback) {
      // autorise les requêtes sans origine (curl, Postman) et tout localhost en dev
      if (!origin || allowedOrigins.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin)) {
        return callback(null, true);
      }
      callback(new Error("Origine non autorisée par CORS"));
    },
  })
);
app.use(express.json());

// Page d'accueil de l'API (utile pour vérifier que le serveur est en ligne)
app.get("/", (_req, res) => {
  res.json({ name: "API DjibDrive", status: "en ligne", health: "/api/health" });
});

// Vérifie que l'API et la base répondent
app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connectée" });
  } catch {
    res.status(503).json({ status: "ok", database: "inaccessible — vérifie DATABASE_URL dans backend/.env" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/cars", carsRoutes);
app.use("/api/admin/cars", adminCarsRoutes);
app.use("/api/bookings", bookingsRoutes);
app.use("/api/admin/bookings", adminBookingsRoutes);
app.use("/api/admin/stats", adminStatsRoutes);
app.use("/api/admin/owners", adminOwnersRoutes);
app.use("/api/purchases", purchasesRoutes);
app.use("/api/admin/purchases", adminPurchasesRoutes);
app.use("/api/admin/payments", adminPaymentsRoutes);
app.use("/api/admin/receipts", adminReceiptsRoutes);
app.use("/api/admin/uploads", adminUploadsRoutes);
app.use("/api/seller-applications", sellerApplicationsRoutes);
app.use("/api/admin/seller-applications", adminSellerApplicationsRoutes);
app.use("/api/seller", sellerRoutes);
app.get("/api/images/:id", serveImage);

// Test email (temporaire — à supprimer après)
import { sendMail } from "./lib/mailer.js";
app.get("/api/test-email", async (req, res) => {
  const to = req.query.to;
  if (!to) return res.json({ error: "?to=email@example.com requis" });
  try {
    const result = await sendMail({
      to,
      subject: "Test DjibDrive — Email fonctionne !",
      html: "<h2>Bravo !</h2><p>Le système d'email DjibDrive fonctionne correctement.</p>",
    });
    res.json({ success: true, messageId: result?.messageId || null, smtpUser: process.env.SMTP_USER ? "configuré" : "MANQUANT", smtpPass: process.env.SMTP_PASS ? "configuré" : "MANQUANT" });
  } catch (err) {
    res.json({ success: false, error: err.message, smtpUser: process.env.SMTP_USER ? "configuré" : "MANQUANT", smtpPass: process.env.SMTP_PASS ? "configuré" : "MANQUANT" });
  }
});

// 404 JSON pour les routes inconnues de l'API
app.use("/api", (_req, res) => {
  res.status(404).json({ message: "Route introuvable" });
});

// Gestionnaire d'erreurs global
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Erreur serveur" });
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`✅ API DjibDrive démarrée sur http://localhost:${port}`);
});
