import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

const Chat = ({ meetingId, user }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  // Use useRef to hold the socket instance
  const socketRef = useRef();

  useEffect(() => {
    // Create socket only once
    socketRef.current = io("http://localhost:5000");

    // Join the room
    socketRef.current.emit("join-room", { meetingId, userId: user.name });

    // Listen for messages
    const handleReceiveMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
    };
    socketRef.current.on("receive-message", handleReceiveMessage);

    // Cleanup on unmount
    return () => {
      socketRef.current.off("receive-message", handleReceiveMessage);
      socketRef.current.disconnect();
    };
  }, [meetingId, user.name]);

  const sendMessage = () => {
    if (!input) return;
    const msg = { message: input, user: user.name };
    socketRef.current.emit("send-message", { meetingId, ...msg });
    setMessages((prev) => [...prev, msg]);
    setInput("");
  };

  return (
    <div style={{ padding: "16px", borderRadius: "8px", backgroundColor: "#1f1f1f", color: "#fff", width: "300px" }}>
      <div style={{ height: "250px", overflowY: "auto", marginBottom: "8px" }}>
        {messages.map((m, idx) => (
          <div key={idx} style={{ marginBottom: "4px" }}>
            <strong>{m.user}:</strong> {m.message}
          </div>
        ))}
      </div>
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyPress={(e) => e.key === "Enter" && sendMessage()}
        placeholder="Type a message"
        style={{ padding: "8px", width: "100%", borderRadius: "4px", border: "none", marginBottom: "8px" }}
      />
      <button
        onClick={sendMessage}
        style={{ padding: "8px 16px", backgroundColor: "#1f8ef1", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", width: "100%" }}
      >
        Send
      </button>
    </div>
  );
};

export default Chat;
