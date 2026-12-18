
import React, { useState } from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import UpdateProfile from "./pages/UpdateProfile";
import Navbar from "./components/Navbar";

export const serverUrl = "http://localhost:8000"

function App() {


  return (
    <>
    <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/update-profile" element={<UpdateProfile />} />
      </Routes>
    </>

  )
}

export default App
