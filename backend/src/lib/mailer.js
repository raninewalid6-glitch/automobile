import { createTransport } from "nodemailer";

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  transporter = createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  console.log("SMTP transporter créé pour", process.env.SMTP_USER);
  return transporter;
}

async function sendMail({ to, subject, html }) {
  const t = getTransporter();
  if (!t) {
    console.warn("SMTP non configuré (SMTP_USER/SMTP_PASS manquants) — email non envoyé à", to);
    return null;
  }
  console.log("Envoi email à", to, "—", subject);
  const result = await t.sendMail({
    from: `"DjibDrive" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  });
  console.log("Email envoyé à", to, "— messageId:", result.messageId);
  return result;
}

function applicationApprovedEmail(name) {
  return {
    subject: "✅ Votre candidature DjibDrive a été approuvée !",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
        <div style="background:linear-gradient(135deg,#dc2626,#f97316);padding:30px;border-radius:16px 16px 0 0;text-align:center">
          <h1 style="color:white;margin:0;font-size:24px">DjibDrive</h1>
          <p style="color:rgba(255,255,255,0.9);margin:8px 0 0">Plateforme automobile n°1 à Djibouti</p>
        </div>
        <div style="background:#f9fafb;padding:30px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 16px 16px">
          <h2 style="color:#16a34a;margin:0 0 16px">Félicitations ${name} !</h2>
          <p style="color:#374151;line-height:1.6">Votre candidature a été <strong style="color:#16a34a">approuvée</strong> par notre équipe.</p>
          <p style="color:#374151;line-height:1.6">Vous pouvez maintenant choisir votre plan d'abonnement et procéder au paiement pour activer votre compte vendeur.</p>
          <div style="text-align:center;margin:24px 0">
            <a href="${process.env.FRONTEND_URL || "https://automobile-loc.vercel.app"}/devenir-vendeur"
               style="display:inline-block;background:linear-gradient(135deg,#dc2626,#f97316);color:white;padding:14px 32px;border-radius:50px;text-decoration:none;font-weight:bold;font-size:16px">
              Choisir mon abonnement
            </a>
          </div>
          <p style="color:#6b7280;font-size:13px;margin:24px 0 0;border-top:1px solid #e5e7eb;padding-top:16px">
            Si vous avez des questions, contactez-nous à support@djibdrive.com
          </p>
        </div>
      </div>`,
  };
}

function applicationRejectedEmail(name, adminNote) {
  return {
    subject: "Réponse à votre candidature DjibDrive",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
        <div style="background:linear-gradient(135deg,#dc2626,#f97316);padding:30px;border-radius:16px 16px 0 0;text-align:center">
          <h1 style="color:white;margin:0;font-size:24px">DjibDrive</h1>
          <p style="color:rgba(255,255,255,0.9);margin:8px 0 0">Plateforme automobile n°1 à Djibouti</p>
        </div>
        <div style="background:#f9fafb;padding:30px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 16px 16px">
          <h2 style="color:#374151;margin:0 0 16px">Bonjour ${name},</h2>
          <p style="color:#374151;line-height:1.6">Nous avons examiné votre candidature et malheureusement, nous ne sommes pas en mesure de l'accepter pour le moment.</p>
          ${adminNote ? `<div style="background:#fff;border-left:4px solid #f97316;padding:12px 16px;margin:16px 0;border-radius:0 8px 8px 0">
            <p style="color:#6b7280;font-size:13px;margin:0 0 4px">Note de l'administrateur :</p>
            <p style="color:#374151;margin:0">${adminNote}</p>
          </div>` : ""}
          <p style="color:#374151;line-height:1.6">N'hésitez pas à soumettre une nouvelle candidature ultérieurement.</p>
          <p style="color:#6b7280;font-size:13px;margin:24px 0 0;border-top:1px solid #e5e7eb;padding-top:16px">
            Si vous avez des questions, contactez-nous à support@djibdrive.com
          </p>
        </div>
      </div>`,
  };
}

export { sendMail, applicationApprovedEmail, applicationRejectedEmail };
