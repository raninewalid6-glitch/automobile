import bcrypt from "bcryptjs";
import { query } from "../config/db.js";
import { sendMail, applicationApprovedEmail, applicationRejectedEmail } from "../lib/mailer.js";

// POST /api/seller-applications — public, soumettre une candidature
export async function submitApplication(req, res, next) {
  try {
    const { fullName, email, phone, businessName, businessType, city, address, description } = req.body || {};

    if (!fullName || !email || !phone || !businessName || !businessType) {
      return res.status(400).json({ message: "Tous les champs obligatoires doivent être remplis" });
    }

    const existing = await query(
      "SELECT id FROM seller_applications WHERE email = $1 AND status = 'PENDING'",
      [email.toLowerCase().trim()]
    );
    if (existing.rowCount > 0) {
      return res.status(409).json({ message: "Une candidature est déjà en cours avec cet email" });
    }

    const { rows } = await query(
      `INSERT INTO seller_applications (full_name, email, phone, business_name, business_type, city, address, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [fullName.trim(), email.toLowerCase().trim(), phone.trim(), businessName.trim(), businessType, city || null, address || null, description || null]
    );

    res.status(201).json({ application: rows[0] });
  } catch (err) {
    next(err);
  }
}

// GET /api/seller-applications/:id — public, vérifier le statut
export async function getApplicationStatus(req, res, next) {
  try {
    const { rows } = await query("SELECT * FROM seller_applications WHERE id = $1", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Candidature introuvable" });
    res.json({ application: rows[0] });
  } catch (err) {
    next(err);
  }
}

// POST /api/seller-applications/:id/subscribe — choisir un plan et payer
export async function subscribeAndPay(req, res, next) {
  try {
    const { plan, phone, pin } = req.body || {};
    const validPlans = ["BASIC", "STANDARD", "PREMIUM", "ENTERPRISE"];

    if (!plan || !validPlans.includes(plan)) {
      return res.status(400).json({ message: "Plan invalide" });
    }
    if (!phone || !pin || pin.length !== 4) {
      return res.status(400).json({ message: "Numéro de téléphone et code PIN (4 chiffres) requis" });
    }

    const { rows } = await query("SELECT * FROM seller_applications WHERE id = $1", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Candidature introuvable" });

    const app = rows[0];
    if (app.status !== "APPROVED") {
      return res.status(400).json({ message: "Cette candidature n'a pas encore été approuvée" });
    }
    if (app.paid) {
      return res.status(400).json({ message: "Le paiement a déjà été effectué" });
    }

    const existingUser = await query("SELECT id FROM users WHERE email = $1", [app.email]);
    let userId;

    const tempPassword = "Djib" + Math.random().toString(36).slice(2, 8);
    let isNewAccount = false;

    if (existingUser.rowCount > 0) {
      userId = existingUser.rows[0].id;
      const passwordHash = await bcrypt.hash(tempPassword, 10);
      await query("UPDATE users SET role = 'OWNER', password_hash = $1 WHERE id = $2", [passwordHash, userId]);
    } else {
      isNewAccount = true;
      const passwordHash = await bcrypt.hash(tempPassword, 10);
      const { rows: newUser } = await query(
        `INSERT INTO users (full_name, email, password_hash, phone, city, address, role)
         VALUES ($1, $2, $3, $4, $5, $6, 'OWNER')
         RETURNING id`,
        [app.full_name, app.email, passwordHash, app.phone, app.city, app.address]
      );
      userId = newUser[0].id;
    }

    await query(
      "UPDATE seller_applications SET plan = $1, paid = true, user_id = $2 WHERE id = $3",
      [plan, userId, req.params.id]
    );

    res.json({
      success: true,
      message: "Paiement effectué ! Votre compte vendeur est créé.",
      email: app.email,
      tempPassword,
    });
  } catch (err) {
    next(err);
  }
}

// --- ADMIN ---

// GET /api/admin/seller-applications
export async function listApplications(req, res, next) {
  try {
    const { rows } = await query("SELECT * FROM seller_applications ORDER BY created_at DESC");
    res.json({ applications: rows });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/admin/seller-applications/:id — approuver ou rejeter
export async function reviewApplication(req, res, next) {
  try {
    const { status, adminNote } = req.body || {};
    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({ message: "Statut invalide (APPROVED ou REJECTED)" });
    }

    const { rows } = await query(
      `UPDATE seller_applications SET status = $1, admin_note = $2, reviewed_at = now()
       WHERE id = $3 RETURNING *`,
      [status, adminNote || null, req.params.id]
    );

    if (rows.length === 0) return res.status(404).json({ message: "Candidature introuvable" });

    const app = rows[0];
    try {
      const emailData = status === "APPROVED"
        ? applicationApprovedEmail(app.full_name)
        : applicationRejectedEmail(app.full_name, adminNote);
      await sendMail({ to: app.email, ...emailData });
    } catch (emailErr) {
      console.error("Erreur envoi email candidature:", emailErr.message, emailErr.stack);
    }

    res.json({ application: app });
  } catch (err) {
    next(err);
  }
}
