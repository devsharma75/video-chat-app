import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import VideoCall from "./components/VideoCall";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />          {/* First page */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/meeting/:id" element={<VideoCall />} />
    </Routes>
  );
}

export default App;
