
import React from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import UpdateProfile from "./pages/UpdateProfile";
import Navbar from "./components/Navbar";
import { ScrollToTop } from "../utils/function.js";
import { ToastContainer } from "react-toastify";
import ChatArea from "./pages/ChatArea.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import { getToken } from "./features/auth";

export const serverUrl = "http://localhost:8000"

const MainLayout = () => (
  <>
    <Navbar />
    <Outlet />
  </>
)

const ProtectedRoute = ({ children }) =>
  getToken() ? children : <Navigate to="/login" replace />

function App() {

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={1000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      <ScrollToTop />

      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/update-profile"
            element={
              <ProtectedRoute>
                <UpdateProfile />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>

      <Routes>
        <Route path="/chat" element={<ChatArea />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>

  )
}

export default App
