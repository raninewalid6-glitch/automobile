import React, { useState } from "react";
import {
  Store,
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  FileText,
  Check,
  ChevronRight,
  Smartphone,
  Lock,
  Crown,
  Star,
  Car,
  Megaphone,
  ArrowLeft,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useLang } from "../lib/i18n";
import { apiFetch } from "../lib/api";
import Footer from "../components/footer";
import useScrollReveal from "../lib/useScrollReveal";

const BUSINESS_TYPES = [
  { value: "garage", labelKey: "seller.typeGarage" },
  { value: "dealer", labelKey: "seller.typeDealer" },
  { value: "company", labelKey: "seller.typeCompany" },
  { value: "individual", labelKey: "seller.typeIndividual" },
];

const PLANS = [
  { key: "BASIC", price: 15000, icon: Car, color: "blue" },
  { key: "STANDARD", price: 20000, icon: Star, color: "red", popular: true },
  { key: "PREMIUM", price: 25000, icon: Crown, color: "orange" },
  { key: "ENTERPRISE", price: 80000, icon: Building2, color: "purple" },
];

export default function BecomeSeller() {
  const { t } = useLang();
  const scrollRef = useScrollReveal();

  const [step, setStep] = useState("form"); // form | pending | approved | plan | payment | success
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [applicationId, setApplicationId] = useState(null);
  const [applicationData, setApplicationData] = useState(null);

  // Form fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");

  // Plan & payment
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [waafiPhone, setWaafiPhone] = useState("");
  const [waafiPin, setWaafiPin] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiFetch("/seller-applications", {
        method: "POST",
        body: { fullName, email, phone, businessName, businessType, city, address, description },
      });
      setApplicationId(data.application.id);
      setApplicationData(data.application);
      setStep("pending");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function checkStatus() {
    if (!applicationId) return;
    setError("");
    setLoading(true);
    try {
      const data = await apiFetch(`/seller-applications/${applicationId}`);
      setApplicationData(data.application);
      if (data.application.status === "APPROVED") {
        setStep("plan");
      } else if (data.application.status === "REJECTED") {
        setStep("rejected");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const [sellerCredentials, setSellerCredentials] = useState(null);

  async function handlePayment() {
    if (!selectedPlan) return;
    setError("");
    setLoading(true);
    try {
      const data = await apiFetch(`/seller-applications/${applicationId}/subscribe`, {
        method: "POST",
        body: { plan: selectedPlan, phone: waafiPhone, pin: waafiPin },
      });
      setSellerCredentials({ email: data.email, password: data.tempPassword });
      setStep("success");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const planPrice = PLANS.find((p) => p.key === selectedPlan)?.price || 0;

  return (
    <div ref={scrollRef} className="min-h-screen bg-white dark:bg-black text-gray-900 dark:text-white transition-colors duration-300">
      {/* Hero */}
      <section className="pt-24 pb-12 px-4 sm:px-6 text-center animate-on-scroll">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-full mb-6">
            <span className="text-green-600 dark:text-green-400 text-sm font-medium">
              <Store className="w-4 h-4 inline mr-2" />
              {t("seller.badge")}
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold mb-4">
            {t("seller.title")}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-base sm:text-lg max-w-xl mx-auto">
            {t("seller.subtitle")}
          </p>
        </div>
      </section>

      <section className="pb-20 px-4 sm:px-6 animate-on-scroll">
        <div className="max-w-2xl mx-auto">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-500 text-sm">
              {error}
            </div>
          )}

          {/* STEP 1: Formulaire de candidature */}
          {step === "form" && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-700 space-y-5">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-red-500" />
                  {t("seller.formTitle")}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">{t("seller.fullName")} *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-black/50 border border-gray-300 dark:border-gray-600 rounded-xl text-sm focus:outline-none focus:border-red-500 transition" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">{t("seller.email")} *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-black/50 border border-gray-300 dark:border-gray-600 rounded-xl text-sm focus:outline-none focus:border-red-500 transition" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">{t("seller.phone")} *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="77 XX XX XX"
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-black/50 border border-gray-300 dark:border-gray-600 rounded-xl text-sm focus:outline-none focus:border-red-500 transition" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">{t("seller.businessName")} *</label>
                    <div className="relative">
                      <Store className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input type="text" required value={businessName} onChange={(e) => setBusinessName(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-black/50 border border-gray-300 dark:border-gray-600 rounded-xl text-sm focus:outline-none focus:border-red-500 transition" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">{t("seller.businessType")} *</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {BUSINESS_TYPES.map((bt) => (
                      <button key={bt.value} type="button" onClick={() => setBusinessType(bt.value)}
                        className={`p-3 rounded-xl border text-sm font-medium transition ${
                          businessType === bt.value
                            ? "border-red-500 bg-red-500/10 text-red-500"
                            : "border-gray-300 dark:border-gray-600 hover:border-red-500/50"
                        }`}>
                        {t(bt.labelKey)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">{t("seller.city")}</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <input type="text" value={city} onChange={(e) => setCity(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-black/50 border border-gray-300 dark:border-gray-600 rounded-xl text-sm focus:outline-none focus:border-red-500 transition" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">{t("seller.address")}</label>
                    <input type="text" value={address} onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white dark:bg-black/50 border border-gray-300 dark:border-gray-600 rounded-xl text-sm focus:outline-none focus:border-red-500 transition" />
                  </div>
                </div>

                <div>
                  <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">{t("seller.description")}</label>
                  <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white dark:bg-black/50 border border-gray-300 dark:border-gray-600 rounded-xl text-sm focus:outline-none focus:border-red-500 transition resize-none" />
                </div>
              </div>

              <button type="submit" disabled={loading || !businessType}
                className="w-full py-3.5 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-full font-semibold hover:shadow-lg hover:shadow-red-500/30 transition disabled:opacity-50 flex items-center justify-center gap-2">
                {loading ? t("seller.sending") : t("seller.submit")}
                {!loading && <ChevronRight className="w-4 h-4" />}
              </button>
            </form>
          )}

          {/* STEP 2: En attente */}
          {step === "pending" && (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-6 bg-yellow-500/10 rounded-full flex items-center justify-center">
                <Clock className="w-10 h-10 text-yellow-500" />
              </div>
              <h2 className="text-2xl font-bold mb-3">{t("seller.pendingTitle")}</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-8">{t("seller.pendingText")}</p>
              <button onClick={checkStatus} disabled={loading}
                className="px-8 py-3 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-full font-semibold hover:shadow-lg transition disabled:opacity-50">
                {loading ? "..." : t("seller.checkStatus")}
              </button>
            </div>
          )}

          {/* STEP: Rejeté */}
          {step === "rejected" && (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-6 bg-red-500/10 rounded-full flex items-center justify-center">
                <XCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold mb-3">{t("seller.rejectedTitle")}</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-4">{t("seller.rejectedText")}</p>
              {applicationData?.admin_note && (
                <p className="text-sm bg-gray-100 dark:bg-gray-800 rounded-xl p-4 inline-block">{applicationData.admin_note}</p>
              )}
            </div>
          )}

          {/* STEP 3: Choisir un plan */}
          {step === "plan" && (
            <div>
              <h2 className="text-2xl font-bold mb-2 text-center">{t("seller.choosePlan")}</h2>
              <p className="text-gray-500 dark:text-gray-400 text-center mb-8">{t("seller.choosePlanDesc")}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {PLANS.map((plan) => {
                  const Icon = plan.icon;
                  return (
                    <button key={plan.key} type="button" onClick={() => setSelectedPlan(plan.key)}
                      className={`relative p-5 rounded-2xl border text-left transition ${
                        selectedPlan === plan.key
                          ? "border-red-500 bg-red-500/5 ring-2 ring-red-500/20"
                          : "border-gray-200 dark:border-gray-700 hover:border-red-500/50"
                      }`}>
                      {plan.popular && (
                        <span className="absolute -top-2.5 right-4 px-2 py-0.5 bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs font-bold rounded-full">
                          {t("pricing.popular")}
                        </span>
                      )}
                      <div className={`w-10 h-10 bg-${plan.color}-500/10 rounded-xl flex items-center justify-center mb-3`}>
                        <Icon className={`w-5 h-5 text-${plan.color}-500`} />
                      </div>
                      <h3 className="font-bold text-lg">{t(`pricing.${plan.key.toLowerCase()}`)}</h3>
                      <p className="text-2xl font-bold mt-1">{plan.price.toLocaleString("fr-FR")} <span className="text-sm font-normal text-gray-500">{t("pricing.fdj")}{t("pricing.perMonth")}</span></p>
                    </button>
                  );
                })}
              </div>

              <button onClick={() => setStep("payment")} disabled={!selectedPlan}
                className="w-full py-3.5 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-full font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center gap-2">
                {t("seller.continue")}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 4: Paiement Waafi */}
          {step === "payment" && (
            <div>
              <button onClick={() => setStep("plan")} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6 transition">
                <ArrowLeft className="w-4 h-4" /> {t("seller.backToPlan")}
              </button>

              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-700 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-green-500" />
                    {t("seller.paymentTitle")}
                  </h2>
                  <span className="text-xl font-bold">{planPrice.toLocaleString("fr-FR")} FDJ</span>
                </div>

                <div>
                  <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">{t("resa.waafiPhone")}</label>
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <input type="tel" value={waafiPhone} onChange={(e) => setWaafiPhone(e.target.value)} placeholder="77 XX XX XX"
                      className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-black/50 border border-gray-300 dark:border-gray-600 rounded-xl text-sm focus:outline-none focus:border-green-500 transition" />
                  </div>
                </div>

                <div>
                  <label className="text-sm text-gray-500 dark:text-gray-400 mb-1 block">{t("resa.waafiPin")}</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <input type="password" maxLength={4} value={waafiPin} onChange={(e) => setWaafiPin(e.target.value.replace(/\D/g, ""))} placeholder="••••"
                      className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-black/50 border border-gray-300 dark:border-gray-600 rounded-xl text-sm focus:outline-none focus:border-green-500 transition" />
                  </div>
                </div>

                <p className="text-xs text-gray-400 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> {t("resa.waafiSecure")}
                </p>
              </div>

              <button onClick={handlePayment} disabled={loading || !waafiPhone || waafiPin.length !== 4}
                className="w-full mt-6 py-3.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full font-semibold hover:shadow-lg hover:shadow-green-500/30 transition disabled:opacity-50 flex items-center justify-center gap-2">
                {loading ? "..." : `${t("seller.payAndSubscribe")} ${planPrice.toLocaleString("fr-FR")} FDJ`}
              </button>
            </div>
          )}

          {/* STEP 5: Succès */}
          {step === "success" && (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-6 bg-green-500/10 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold mb-3">{t("seller.successTitle")}</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-4">{t("seller.successText")}</p>

              {sellerCredentials && (
                <div className="max-w-md mx-auto bg-green-500/5 border border-green-500/30 rounded-2xl p-6 mb-6 text-left space-y-3">
                  <h3 className="font-bold text-green-600 dark:text-green-400 text-center mb-4">Vos identifiants de connexion</h3>
                  <div className="flex items-center justify-between bg-white dark:bg-black/50 rounded-xl px-4 py-3">
                    <span className="text-sm text-gray-500">Email</span>
                    <span className="font-mono font-bold text-sm">{sellerCredentials.email}</span>
                  </div>
                  <div className="flex items-center justify-between bg-white dark:bg-black/50 rounded-xl px-4 py-3">
                    <span className="text-sm text-gray-500">Mot de passe</span>
                    <span className="font-mono font-bold text-sm text-green-600">{sellerCredentials.password}</span>
                  </div>
                  <p className="text-xs text-center text-orange-500 mt-2">Notez bien votre mot de passe, il ne sera plus affiché.</p>
                </div>
              )}

              <a href="/seller"
                className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full font-semibold hover:shadow-lg hover:shadow-green-500/30 transition text-lg">
                <Store className="w-5 h-5" />
                Accéder à mon espace vendeur
                <ChevronRight className="w-5 h-5" />
              </a>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
