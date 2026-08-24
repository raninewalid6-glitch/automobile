import React, { useEffect, useState } from "react";
import { X, CalendarDays, CheckCircle2, Smartphone, Lock } from "lucide-react";
import { useAuth } from "../context/userContext";
import { apiFetch } from "../lib/api";
import { useLang } from "../lib/i18n";

function Reservation({
  showReservationModal,
  setShowReservationModal,
  selectedCar,
}) {
  const { user, token } = useAuth();
  const { t, lang } = useLang();

  const [reservationForm, setReservationForm] = useState({
    nom: user?.nom || "",
    prenom: user?.prenom || "",
    telephone: user?.telephone || "",
    dateDebut: "",
    dateFin: "",
    message: "",
    waafiPhone: "",
    waafiPin: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Bloque le défilement de la page derrière la fenêtre (évite la double barre de défilement)
  useEffect(() => {
    if (!showReservationModal) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showReservationModal]);

  const inputClass = "w-full bg-white dark:bg-black/50 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-3 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors duration-300";
  const labelClass = "text-sm text-gray-500 dark:text-gray-400 mb-2 block";

  const calculateTotalPrice = () => {
    if (!reservationForm.dateDebut || !reservationForm.dateFin) return 0;
    const start = new Date(reservationForm.dateDebut);
    const end = new Date(reservationForm.dateFin);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    if (days <= 0) return 0;
    return days * selectedCar.pricePerDay;
  };

  const handleReservationSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const bookingData = await apiFetch("/bookings", {
        method: "POST",
        token,
        body: {
          carId: selectedCar.id,
          startDate: reservationForm.dateDebut,
          endDate: reservationForm.dateFin,
        },
      });

      const payData = await apiFetch(`/bookings/${bookingData.booking.id}/pay`, {
        method: "POST",
        token,
        body: {
          phone: reservationForm.waafiPhone,
          pin: reservationForm.waafiPin,
        },
      });

      setConfirmedBooking({ ...payData.booking, paid: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    setShowReservationModal(false);
    setConfirmedBooking(null);
    setError("");
    setReservationForm((current) => ({ ...current, dateDebut: "", dateFin: "", message: "", waafiPhone: "", waafiPin: "" }));
  };

  if (!showReservationModal || !selectedCar) return null;

  // Écran de confirmation après une réservation réussie
  if (confirmedBooking) {
    return (
      <div className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm z-50 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-6">
        <div className="bg-white dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-800 rounded-2xl max-w-md w-full border border-gray-200 dark:border-gray-700 relative my-8 p-8 text-center transition-colors duration-300">
          <div className="w-16 h-16 bg-green-500/15 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold mb-2">{t("resa.successTitle")}</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-2">
            {t("resa.successText1")} <span className="font-semibold text-gray-900 dark:text-white">{selectedCar.name}</span> {t("resa.successText2")}
          </p>
          {confirmedBooking.paid && (
            <p className="inline-flex items-center gap-2 rounded-full bg-green-500/10 border border-green-500/30 px-4 py-1.5 text-sm font-semibold text-green-600 dark:text-green-400 mb-4">
              <Smartphone className="w-4 h-4" /> {t("resa.paidViaWaafi")}
            </p>
          )}
          <div className="bg-gray-100 dark:bg-black/50 rounded-xl p-4 mb-6 text-left space-y-2 text-sm transition-colors duration-300">
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">{t("resa.from")}</span>
              <span className="font-semibold">{new Date(confirmedBooking.startDate).toLocaleDateString(lang === "ar" ? "ar-DJ" : lang === "so" ? "so-DJ" : lang === "en" ? "en-GB" : "fr-FR")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">{t("resa.to")}</span>
              <span className="font-semibold">{new Date(confirmedBooking.endDate).toLocaleDateString(lang === "ar" ? "ar-DJ" : lang === "so" ? "so-DJ" : lang === "en" ? "en-GB" : "fr-FR")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">{t("resa.durationShort")}</span>
              <span className="font-semibold">{confirmedBooking.days} {t("resa.days")}</span>
            </div>
            <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-2">
              <span className="font-bold">{t("resa.totalShort")}</span>
              <span className="font-bold text-red-500">{confirmedBooking.totalAmount.toLocaleString()} FDJ</span>
            </div>
          </div>
          <button
            onClick={closeModal}
            className="w-full py-3 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
          >
            {t("resa.close")}
          </button>
        </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-6">
      <div className="bg-white dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-800 rounded-2xl max-w-2xl w-full border border-gray-200 dark:border-gray-700 relative my-8 transition-colors duration-300">
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white z-10 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <CalendarDays className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2">{t("resa.title")}</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              {t("resa.sub")}
            </p>
          </div>

          {/* Car info */}
          <div className="bg-gray-100 dark:bg-black/50 rounded-xl p-4 mb-6 flex items-center space-x-4 transition-colors duration-300">
            <img
              src={selectedCar.image}
              alt={selectedCar.name}
              className="w-24 h-24 object-cover rounded-lg"
            />
            <div className="flex-1">
              <h3 className="font-bold text-lg">{selectedCar.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {selectedCar.brand} • {selectedCar.year}
              </p>
              <p className="text-orange-500 font-semibold mt-1">
                FDJ {selectedCar.pricePerDay}/jour
              </p>
            </div>
          </div>

          <form onSubmit={handleReservationSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>{t("auth.lastname")}</label>
                <input
                  type="text"
                  value={reservationForm.nom}
                  onChange={(e) => setReservationForm({ ...reservationForm, nom: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>{t("auth.firstname")}</label>
                <input
                  type="text"
                  value={reservationForm.prenom}
                  onChange={(e) => setReservationForm({ ...reservationForm, prenom: e.target.value })}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>{t("resa.phone")}</label>
              <input
                type="tel"
                value={reservationForm.telephone}
                onChange={(e) => setReservationForm({ ...reservationForm, telephone: e.target.value })}
                className={inputClass}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>{t("resa.startDate")}</label>
                <input
                  type="date"
                  value={reservationForm.dateDebut}
                  onChange={(e) => setReservationForm({ ...reservationForm, dateDebut: e.target.value })}
                  className={inputClass}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>{t("resa.endDate")}</label>
                <input
                  type="date"
                  value={reservationForm.dateFin}
                  onChange={(e) => setReservationForm({ ...reservationForm, dateFin: e.target.value })}
                  className={inputClass}
                  min={reservationForm.dateDebut || new Date().toISOString().split("T")[0]}
                  required
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>{t("resa.messageOpt")}</label>
              <textarea
                value={reservationForm.message}
                onChange={(e) => setReservationForm({ ...reservationForm, message: e.target.value })}
                className={`${inputClass} h-24 resize-none`}
                placeholder={t("resa.messagePh")}
              />
            </div>

            {/* Prix récap */}
            {reservationForm.dateDebut && reservationForm.dateFin && (
              <div className="bg-red-50 dark:bg-gradient-to-r dark:from-red-600/20 dark:to-orange-600/20 border border-red-200 dark:border-red-600/30 rounded-xl p-4 transition-colors duration-300">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-500 dark:text-gray-400">{t("resa.duration")}</span>
                  <span className="font-semibold">
                    {Math.ceil((new Date(reservationForm.dateFin) - new Date(reservationForm.dateDebut)) / (1000 * 60 * 60 * 24))} {t("resa.days")}
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-500 dark:text-gray-400">{t("resa.pricePerDay")}</span>
                  <span className="font-semibold">{selectedCar.pricePerDay} FDJ</span>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold">{t("resa.total")}</span>
                    <span className="text-2xl font-bold text-red-500">
                      {calculateTotalPrice().toLocaleString()} FDJ
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Paiement Waafi */}
            {reservationForm.dateDebut && reservationForm.dateFin && calculateTotalPrice() > 0 && (
              <div className="rounded-xl border border-green-500/30 bg-green-500/5 dark:bg-green-500/10 p-5 space-y-4 transition-colors duration-300">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-green-500 rounded-lg flex items-center justify-center shadow-lg shadow-green-600/25">
                    <Smartphone className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white">{t("resa.payWithWaafi")}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{t("resa.waafiDesc")}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>{t("resa.waafiPhone")}</label>
                    <input
                      type="tel"
                      value={reservationForm.waafiPhone}
                      onChange={(e) => setReservationForm({ ...reservationForm, waafiPhone: e.target.value })}
                      placeholder="+253 77 XX XX XX"
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t("resa.waafiPin")}</label>
                    <input
                      type="password"
                      value={reservationForm.waafiPin}
                      onChange={(e) => setReservationForm({ ...reservationForm, waafiPin: e.target.value.replace(/\D/g, "") })}
                      placeholder="••••"
                      maxLength={4}
                      className={`${inputClass} text-center text-xl tracking-[0.3em]`}
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-lg bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 px-3 py-2 transition-colors duration-300">
                  <Lock className="w-4 h-4 text-blue-500 shrink-0" />
                  <p className="text-xs text-blue-600 dark:text-blue-300">{t("resa.waafiSecure")}</p>
                </div>
              </div>
            )}

            {error && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-500">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-lg font-semibold text-lg hover:shadow-lg hover:shadow-red-500/50 transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!reservationForm.dateDebut || !reservationForm.dateFin || !reservationForm.waafiPhone || reservationForm.waafiPin.length !== 4 || submitting}
            >
              {submitting ? t("resa.sending") : `${t("resa.payAndConfirm")} ${calculateTotalPrice().toLocaleString()} FDJ`}
            </button>
          </form>
        </div>
      </div>
      </div>
    </div>
  );
}

export default Reservation;