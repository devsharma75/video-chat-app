import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const [meetingId, setMeetingId] = useState("");
  const [createdMeetingId, setCreatedMeetingId] = useState("");
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.reload();
  };

  // Join meeting
  const joinMeeting = () => {
    if (!meetingId) return alert("Enter Meeting ID");
    navigate(`/meeting/${meetingId}`);
  };

  // Create new meeting
  const createMeeting = () => {
    const id = Math.random().toString(36).substring(2, 10);
    setCreatedMeetingId(id);
    setMeetingId(id);
  };

  // Copy meeting link to clipboard
  const copyLink = () => {
    if (!meetingId) return alert("Create a meeting first");
    const link = `${window.location.origin}/meeting/${meetingId}`;
    navigator.clipboard.writeText(link);
    alert(`Meeting link copied:\n${link}`);
  };

  // Fullscreen dark background styles
  const containerStyle = {
    width: "100vw",
    height: "100vh",
    backgroundColor: "#121212",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    gap: "20px",
    padding: "20px",
    boxSizing: "border-box",
  };

  const headerStyle = {
    width: "80%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
  };

  const inputStyle = {
    padding: "12px",
    width: "300px",
    borderRadius: "6px",
    border: "1px solid #333",
    backgroundColor: "#1f1f1f",
    color: "#fff",
    outline: "none",
    fontSize: "16px",
  };

  const buttonStyle = {
    padding: "12px 20px",
    borderRadius: "6px",
    border: "none",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold",
  };

  const buttonJoin = { ...buttonStyle, backgroundColor: "#1f8ef1", color: "#fff", flex: 1 };
  const buttonCreate = { ...buttonStyle, backgroundColor: "#00b894", color: "#fff", flex: 1 };
  const buttonCopy = { ...buttonStyle, backgroundColor: "#f39c12", color: "#fff", flex: 1 };
  const buttonLogout = { ...buttonStyle, backgroundColor: "#e74c3c", color: "#fff" };

  const infoBoxStyle = {
    marginTop: "10px",
    backgroundColor: "#2c2c2c",
    padding: "10px",
    borderRadius: "6px",
    width: "300px",
    textAlign: "center",
    color: "#fff",
    fontSize: "16px",
  };

  if (!user) {
    return (
      <div style={containerStyle}>
        <h1 style={{ fontSize: "36px", fontWeight: "bold" }}>Video Chat App</h1>
        <div style={{ display: "flex", gap: "20px" }}>
          <button style={{ ...buttonStyle, backgroundColor: "#1f8ef1", color: "#fff" }} onClick={() => navigate("/login")}>Login</button>
          <button style={{ ...buttonStyle, backgroundColor: "#00b894", color: "#fff" }} onClick={() => navigate("/signup")}>Signup</button>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <p style={{ fontSize: "18px" }}>Hello, {user.name}</p>
        <button style={buttonLogout} onClick={handleLogout}>Logout</button>
      </div>

      <h1 style={{ fontSize: "32px", fontWeight: "bold", marginBottom: "15px" }}>Enter or Create Meeting</h1>

      <input
        type="text"
        placeholder="Enter Meeting ID"
        style={inputStyle}
        value={meetingId}
        onChange={(e) => setMeetingId(e.target.value)}
      />

      <div style={{ display: "flex", gap: "10px", marginTop: "15px", width: "300px" }}>
        <button style={buttonJoin} onClick={joinMeeting}>Join Meeting</button>
        <button style={buttonCreate} onClick={createMeeting}>Create New</button>
        <button style={buttonCopy} onClick={copyLink}>Copy Link</button>
      </div>

      {/* Show Created Meeting ID */}
      {createdMeetingId && (
        <div style={infoBoxStyle}>
          New Meeting ID: <strong>{createdMeetingId}</strong>
        </div>
      )}
    </div>
  );
};

export default Home;
