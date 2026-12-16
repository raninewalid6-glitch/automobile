import React, { lazy, Suspense, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
} from "react-router-dom";
import Navbar from "./components/navbar";
import Connexion from "./components/login";
import { LanguageProvider } from "./lib/i18n";

const Home = lazy(() => import("./pages/home"));
const Cars = lazy(() => import("./pages/car"));
const Services = lazy(() => import("./pages/services"));
const About = lazy(() => import("./pages/about"));
const Contact = lazy(() => import("./pages/contact"));
const MyReservations = lazy(() => import("./pages/myreservations"));
const BecomeSeller = lazy(() => import("./pages/become-seller"));

const AdminLoginPage = lazy(() => import("./admin/pages/AdminLoginPage"));
const AdminLayout = lazy(() => import("./admin/layout/AdminLayout"));
const RequireAdminAuth = lazy(() => import("./admin/components/RequireAdminAuth"));
const DashboardPage = lazy(() => import("./admin/pages/DashboardPage"));
const CarsPage = lazy(() => import("./admin/pages/CarsPage"));
const CarFormPage = lazy(() => import("./admin/pages/CarFormPage"));
const CarDetailsPage = lazy(() => import("./admin/pages/CarDetailsPage"));
const OwnersPage = lazy(() => import("./admin/pages/OwnersPage"));
const OwnerDetailsPage = lazy(() => import("./admin/pages/OwnerDetailsPage"));
const BookingsPage = lazy(() => import("./admin/pages/BookingsPage"));
const BookingDetailsPage = lazy(() => import("./admin/pages/BookingDetailsPage"));
const PurchasesPage = lazy(() => import("./admin/pages/PurchasesPage"));
const PurchaseDetailsPage = lazy(() => import("./admin/pages/PurchaseDetailsPage"));
const PaymentsPage = lazy(() => import("./admin/pages/PaymentsPage"));
const ReceiptsPage = lazy(() => import("./admin/pages/ReceiptsPage"));
const SettingsPage = lazy(() => import("./admin/pages/SettingsPage"));
const SellerApplicationsPage = lazy(() => import("./admin/pages/SellerApplicationsPage"));

const SellerLoginPage = lazy(() => import("./seller/pages/SellerLoginPage"));
const SellerLayout = lazy(() => import("./seller/layout/SellerLayout"));
const SellerDashboard = lazy(() => import("./seller/pages/SellerDashboard"));
const SellerCarsPage = lazy(() => import("./seller/pages/SellerCarsPage"));
const SellerCarForm = lazy(() => import("./seller/pages/SellerCarForm"));
const RequireSellerAuth = lazy(() => import("./seller/components/RequireSellerAuth"));

const LazySellerAuthProvider = lazy(() =>
  import("./seller/context/SellerAuthContext").then((m) => ({ default: m.SellerAuthProvider }))
);

function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function PublicLayout() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showReservationModal, setShowReservationModal] = useState(false);

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar setShowLoginModal={setShowLoginModal} />
      <Outlet />
      <Connexion
        showLoginModal={showLoginModal}
        setShowLoginModal={setShowLoginModal}
        setShowReservationModal={setShowReservationModal}
      />
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
    <Router>
      <Suspense fallback={<Loading />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/cars" element={<Cars />} />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/mes-reservations" element={<MyReservations />} />
          <Route path="/devenir-vendeur" element={<BecomeSeller />} />
        </Route>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/seller/login" element={
          <LazySellerAuthProvider><SellerLoginPage /></LazySellerAuthProvider>
        } />
        <Route
          path="/seller"
          element={
            <LazySellerAuthProvider>
              <RequireSellerAuth>
                <SellerLayout />
              </RequireSellerAuth>
            </LazySellerAuthProvider>
          }
        >
          <Route index element={<SellerDashboard />} />
          <Route path="cars" element={<SellerCarsPage />} />
          <Route path="cars/new" element={<SellerCarForm />} />
          <Route path="cars/:id/edit" element={<SellerCarForm />} />
        </Route>
        <Route
          path="/admin"
          element={
            <RequireAdminAuth>
              <AdminLayout />
            </RequireAdminAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="cars" element={<CarsPage />} />
          <Route path="cars/new" element={<CarFormPage />} />
          <Route path="cars/:id/edit" element={<CarFormPage />} />
          <Route path="cars/:id" element={<CarDetailsPage />} />
          <Route path="owners" element={<OwnersPage />} />
          <Route path="owners/:id" element={<OwnerDetailsPage />} />
          <Route path="bookings" element={<BookingsPage />} />
          <Route path="bookings/:id" element={<BookingDetailsPage />} />
          <Route path="purchases" element={<PurchasesPage />} />
          <Route path="purchases/:id" element={<PurchaseDetailsPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="receipts" element={<ReceiptsPage />} />
          <Route path="seller-applications" element={<SellerApplicationsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
      </Suspense>
    </Router>
    </LanguageProvider>
  );
}

export default App;
