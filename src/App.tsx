import React from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { BusinessModelPage } from "./pages/BusinessModelPage";
import { ImpactPage } from "./pages/ImpactPage";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { SignupPage } from "./pages/SignupPage";
import { ClinicDashboardPage } from "./roles/clinic/ClinicDashboardPage";
import { ClinicEmergencyPage } from "./roles/clinic/ClinicEmergencyPage";
import { ClinicInventoryPage } from "./roles/clinic/ClinicInventoryPage";
import { ClinicLayout } from "./roles/clinic/ClinicLayout";
import { ClinicOrdersPage } from "./roles/clinic/ClinicOrdersPage";
import { ClinicProfilePage } from "./roles/clinic/ClinicProfilePage";
import { ClinicSettingsPage } from "./roles/clinic/ClinicSettingsPage";
import { ClinicTestsPage } from "./roles/clinic/ClinicTestsPage";
import { DoctorAppointmentsPage } from "./roles/doctor/DoctorAppointmentsPage";
import { DoctorAvailabilityPage } from "./roles/doctor/DoctorAvailabilityPage";
import { DoctorConsultPage } from "./roles/doctor/DoctorConsultPage";
import { DoctorDashboardPage } from "./roles/doctor/DoctorDashboardPage";
import { DoctorLayout } from "./roles/doctor/DoctorLayout";
import { DoctorPatientDetailPage } from "./roles/doctor/DoctorPatientDetailPage";
import { DoctorPatientsPage } from "./roles/doctor/DoctorPatientsPage";
import { DoctorPrescriptionPage } from "./roles/doctor/DoctorPrescriptionPage";
import { DoctorProfilePage } from "./roles/doctor/DoctorProfilePage";
import { DoctorReviewsPage } from "./roles/doctor/DoctorReviewsPage";
import { DoctorSettingsPage } from "./roles/doctor/DoctorSettingsPage";
import { AiMedicineFinderPage } from "./roles/patient/AiMedicineFinderPage";
import { AiSpecialistFinderPage } from "./roles/patient/AiSpecialistFinderPage";
import { DoctorDirectoryPage } from "./roles/patient/DoctorDirectoryPage";
import { DoctorProfilePage as PatientDoctorDetailPage } from "./roles/patient/DoctorProfilePage";
import { PatientAppointmentsPage } from "./roles/patient/PatientAppointmentsPage";
import { PatientCallPage } from "./roles/patient/PatientCallPage";
import { PatientCartPage } from "./roles/patient/PatientCartPage";
import { PatientEmergencyPage } from "./roles/patient/PatientEmergencyPage";
import { PatientHomePage } from "./roles/patient/PatientHomePage";
import { PatientLayout } from "./roles/patient/PatientLayout";
import { PatientMedicinesPage } from "./roles/patient/PatientMedicinesPage";
import { PatientOrdersPage } from "./roles/patient/PatientOrdersPage";
import { PatientPrescriptionPage } from "./roles/patient/PatientPrescriptionPage";
import { PatientRecordsPage } from "./roles/patient/PatientRecordsPage";
import { PatientSettingsPage } from "./roles/patient/PatientSettingsPage";
import { PatientTestsPage } from "./roles/patient/PatientTestsPage";
import { ToastContainer } from "./shared/components/Toast";
import { LanguageProvider } from "./shared/i18n/useT";
import { AppStoreProvider, useAppStore } from "./shared/store/AppStore";
import { ThemeProvider } from "./shared/theme/ThemeProvider";
import { Role } from "./shared/types";

const RoleGuard: React.FC<{ role: Role; Layout: React.FC<{ children: React.ReactNode }> }> = ({
  role,
  Layout,
}) => {
  const { session } = useAppStore();

  if (!session) {
    return <Navigate to="/login" replace />;
  }
  if (session.role !== role) {
    return <Navigate to={`/${session.role}`} replace />;
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppStoreProvider>
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/impact" element={<ImpactPage />} />
              <Route path="/business-model" element={<BusinessModelPage />} />

              {/* Patient panel */}
              <Route path="/patient" element={<RoleGuard role="patient" Layout={PatientLayout} />}>
                <Route index element={<PatientHomePage />} />
                <Route path="doctors" element={<DoctorDirectoryPage />} />
                <Route path="doctors/ai-finder" element={<AiSpecialistFinderPage />} />
                <Route path="doctors/:id" element={<PatientDoctorDetailPage />} />
                <Route path="appointments" element={<PatientAppointmentsPage />} />
                <Route path="call/:appointmentId" element={<PatientCallPage />} />
                <Route path="medicines" element={<PatientMedicinesPage />} />
                <Route path="medicines/ai-finder" element={<AiMedicineFinderPage />} />
                <Route path="cart" element={<PatientCartPage />} />
                <Route path="orders" element={<PatientOrdersPage />} />
                <Route path="tests" element={<PatientTestsPage />} />
                <Route path="records" element={<PatientRecordsPage />} />
                <Route path="records/prescriptions/:id" element={<PatientPrescriptionPage />} />
                <Route path="emergency" element={<PatientEmergencyPage />} />
                <Route path="settings" element={<PatientSettingsPage />} />
              </Route>

              {/* Doctor panel */}
              <Route path="/doctor" element={<RoleGuard role="doctor" Layout={DoctorLayout} />}>
                <Route index element={<DoctorDashboardPage />} />
                <Route path="appointments" element={<DoctorAppointmentsPage />} />
                <Route path="consult/:appointmentId" element={<DoctorConsultPage />} />
                <Route path="patients" element={<DoctorPatientsPage />} />
                <Route path="patients/:patientId" element={<DoctorPatientDetailPage />} />
                <Route path="availability" element={<DoctorAvailabilityPage />} />
                <Route path="reviews" element={<DoctorReviewsPage />} />
                <Route path="prescriptions/:id" element={<DoctorPrescriptionPage />} />
                <Route path="profile" element={<DoctorProfilePage />} />
                <Route path="settings" element={<DoctorSettingsPage />} />
              </Route>

              {/* Clinic panel */}
              <Route path="/clinic" element={<RoleGuard role="clinic" Layout={ClinicLayout} />}>
                <Route index element={<ClinicDashboardPage />} />
                <Route path="inventory" element={<ClinicInventoryPage />} />
                <Route path="orders" element={<ClinicOrdersPage />} />
                <Route path="tests" element={<ClinicTestsPage />} />
                <Route path="emergency" element={<ClinicEmergencyPage />} />
                <Route path="profile" element={<ClinicProfilePage />} />
                <Route path="settings" element={<ClinicSettingsPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <ToastContainer />
          </BrowserRouter>
        </AppStoreProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
