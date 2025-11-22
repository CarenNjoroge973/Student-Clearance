import { useEffect, useState } from "react";

import { Route, Routes } from "react-router-dom";
import ClearanceHomeLayout from "./components/clearance-app/ClearanceHomeLayout";
import AdminLayout from "./components/admin-view/Admin-layout";
import ClearanceHome from "./pages/clearance-app-view/ClearanceHome";
import ClearanceAuthLayout from "./components/auth/layouts";
import AdminDashboard from "./pages/admin-view/AdminDashboard";
import { Skeleton } from "./components/ui/skeleton";
import AuthLogin from "./pages/auth/AuthLogin";
import AuthRegister from "./pages/auth/AuthRegister";
import { useDispatch, useSelector } from "react-redux";
import { checkAuth } from "./Store/authSlice";
import CheckAuth from "./components/common/CheckAuth";
import NotFoundpg from "./pages/not-found/NotFoundpg";
import EnroledStudent from "./pages/admin-view/enrol";
import Department from "./pages/admin-view/departments";
import EnrollStudentPage from "./pages/admin-view/EnrolStudentPage";
import EnrolledStudents from "./pages/admin-view/EnrolledStudents";
import ClearanceStart from "./pages/clearance-app-view/ClearanceStart";
import PaymentCancel from "./pages/clearance-app-view/PaymentCancel";
import DepartmentSuccess from "./pages/clearance-app-view/departmentSuccess";
import UserAccountContent from "./components/clearance-app/UserAccountContent";
import TrackProgress from "./pages/clearance-app-view/TrackProgress";
import CompletionForm from "./pages/clearance-app-view/CompletionForm";
import AboutUs from "./pages/clearance-app-view/AboutUs";
import Contact from "./pages/clearance-app-view/Contact";
import ResetPassword from "./pages/auth/ResetPassword";
import OtpVerification from "./pages/auth/otpVerification";
import EnterNewPassword from "./pages/auth/EnterNewPass";

function App() {
  const { isAuthenticated, user, isLoading } = useSelector(
    (state) => state.auth
  );
  console.log("user info", user);
  console.log("Authentication", isAuthenticated);
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);
  console.log("Check if loading", isLoading);
  if (isLoading) return <Skeleton className="w-[100%] h-[100%] bg-black " />;

  return (
    <div className="flex flex-col overflow-hidden bg-white">
      <Routes>
        <Route
          path="/"
          element={ <CheckAuth isAuthenticated={isAuthenticated} user={user} isLoading={isLoading} >
          <ClearanceHomeLayout />
          </CheckAuth>
            
          }
        />
        <Route
          path="/auth"
          element={
            <CheckAuth isAuthenticated={isAuthenticated} user={user} isLoading={isLoading}>
              <ClearanceAuthLayout />
            </CheckAuth>
          }
        >
          <Route path="login" element={<AuthLogin />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="register" element={<AuthRegister />} />
          <Route path="enterOtp" element={<OtpVerification />} />
          <Route path="enterPassword" element={<EnterNewPassword />} />
        </Route> 
        <Route
          path="/admin"
          element={
            <CheckAuth isAuthenticated={isAuthenticated} user={user} isLoading={isLoading}>
              <AdminLayout />
            </CheckAuth>
          }
        >
          <Route path="dashboard" element={<AdminDashboard />} />
           <Route path="enroll" element={<EnroledStudent />} />
          <Route path="departments" element={<Department />} />
          <Route path="students" element={<EnrolledStudents />} />
          <Route path="/admin/enroll/:id" element={<EnrollStudentPage />} />

        </Route>
        <Route
          path="/clearance"
          element={
            <CheckAuth isAuthenticated={isAuthenticated} user={user} isLoading={isLoading}>
              <ClearanceHomeLayout />
            </CheckAuth>
          }
        >
          <Route path="home" element={<ClearanceHome />} />
           <Route path="progress" element={<TrackProgress />} />
           <Route path="start" element={<ClearanceStart />} />
           <Route path="cancel" element={<PaymentCancel />} />
           <Route path="about" element={<AboutUs />} />
           <Route path="contact" element={<Contact />} />
           <Route path="success" element={<DepartmentSuccess />} />
           <Route path="account" element={<UserAccountContent />} />
           <Route path="form" element={<CompletionForm />} />
          {/* 
          <Route path="search" element={<Search />} />  */}
        </Route>
        <Route path="*" element={<NotFoundpg />} />
        <Route
          path="unauth-page"
          element={
            <p>
              Not authenticated .. later Linus create file to render the page
              now is just a p tag element{" "}
            </p>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
