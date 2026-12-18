
import React from "react";
import { Route, Routes,  } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import UpdateProfile from "./pages/UpdateProfile";
import Navbar from "./components/Navbar";
import { ScrollToTop } from "../utils/function.js";
import { ToastContainer } from "react-toastify";
import ChatArea from "./pages/ChatArea.jsx";

export const serverUrl = "http://localhost:8000"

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
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/chat" element={<ChatArea />} />
        <Route path="/update-profile" element={<UpdateProfile />} />
      </Routes>
    </>

  )
}

export default App
