import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";

const SERVER_URL = "http://localhost:5000";

const VideoCall = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const localVideoRef = useRef();
  const remoteVideoRef = useRef();
  const messagesEndRef = useRef(null);

  const socketRef = useRef(null);
  const peerConnectionRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [chatOpen, setChatOpen] = useState(true);

  const user = JSON.parse(localStorage.getItem("user"));

  const config = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

  // Scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    // Initialize socket once
    socketRef.current = io(SERVER_URL);

    // Join room
    socketRef.current.emit("join-room", { meetingId: id, userId: user.name });

    // Peer connection
    const pc = new RTCPeerConnection(config);
    peerConnectionRef.current = pc;

    // Local video
    navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((stream) => {
      localVideoRef.current.srcObject = stream;
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    });

    // Remote video
    pc.ontrack = (event) => {
      remoteVideoRef.current.srcObject = event.streams[0];
    };

    // ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current.emit("ice-candidate", { candidate: event.candidate, meetingId: id });
      }
    };

    // WebRTC signaling
    socketRef.current.on("user-connected", async () => {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socketRef.current.emit("offer", { offer, meetingId: id });
    });

    socketRef.current.on("offer", async ({ offer }) => {
      await pc.setRemoteDescription(offer);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socketRef.current.emit("answer", { answer, meetingId: id });
    });

    socketRef.current.on("answer", async ({ answer }) => {
      await pc.setRemoteDescription(answer);
    });

    socketRef.current.on("ice-candidate", async ({ candidate }) => {
      try {
        await pc.addIceCandidate(candidate);
      } catch (err) {
        console.error(err);
      }
    });

    // Chat listener (avoid duplicate messages)
    const handleMessage = ({ message, user: username, time }) => {
      if (username === user.name) return; // ignore own message from server
      setMessages((prev) => [...prev, { message, user: username, time }]);
    };
    socketRef.current.on("receive-message", handleMessage);

    return () => {
      socketRef.current.off("receive-message", handleMessage);
      socketRef.current.disconnect();
      pc.close();
    };
  }, [id, user.name]);

  const sendMessage = () => {
    if (!newMessage) return;
    const timeNow = Date.now();
    const msg = { message: newMessage, user: user.name, time: timeNow };

    // Add locally
    setMessages((prev) => [...prev, msg]);

    // Send to server
    socketRef.current.emit("send-message", { meetingId: id, ...msg });

    setNewMessage("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  const leaveCall = () => navigate("/");

  // Inline styles
  const containerStyle = {
    width: "100vw",
    height: "100vh",
    display: "flex",
    flexDirection: "row",
    backgroundColor: "#121212",
    color: "#fff",
    overflow: "hidden",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  };
  const videoContainerStyle = {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    gap: "20px",
    flexWrap: "wrap",
  };
  const videoStyle = {
    width: "45%",
    height: "60%",
    borderRadius: "10px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.4)",
    backgroundColor: "#000",
    objectFit: "cover",
  };
  const localVideoStyle = { ...videoStyle, border: "2px solid #1f8ef1" };
  const chatBoxStyle = {
    width: "320px",
    backgroundColor: "#1f1f1f",
    display: "flex",
    flexDirection: "column",
    borderLeft: "1px solid #333",
    position: "relative",
  };
  const chatHeaderStyle = {
    padding: "10px",
    backgroundColor: "#272727",
    fontWeight: "bold",
    textAlign: "center",
    borderBottom: "1px solid #333",
  };
  const chatMessagesStyle = { flex: 1, padding: "10px", overflowY: "auto" };
  const chatInputContainerStyle = { display: "flex", borderTop: "1px solid #333", padding: "5px" };
  const chatInputStyle = {
    flex: 1,
    padding: "8px",
    borderRadius: "5px",
    border: "none",
    outline: "none",
    fontSize: "14px",
    backgroundColor: "#2c2c2c",
    color: "#fff",
  };
  const chatButtonStyle = {
    padding: "8px 12px",
    marginLeft: "5px",
    borderRadius: "5px",
    border: "none",
    backgroundColor: "#1f8ef1",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "bold",
  };
  const messageStyle = (isUser) => ({
    backgroundColor: isUser ? "#1f8ef1" : "#333",
    color: "#fff",
    padding: "6px 10px",
    borderRadius: "8px",
    marginBottom: "8px",
    alignSelf: isUser ? "flex-end" : "flex-start",
    maxWidth: "80%",
    wordBreak: "break-word",
    fontSize: "15px",
  });
  const controlsStyle = {
    position: "absolute",
    bottom: "20px",
    left: "50%",
    transform: "translateX(-50%)",
    display: "flex",
    gap: "15px",
  };
  const controlButtonStyle = {
    padding: "10px 15px",
    borderRadius: "50%",
    border: "none",
    backgroundColor: "#1f8ef1",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: "16px",
  };

  return (
    <div style={containerStyle}>
      <div style={videoContainerStyle}>
        <video ref={localVideoRef} autoPlay muted style={localVideoStyle} />
        <video ref={remoteVideoRef} autoPlay style={videoStyle} />
        <div style={controlsStyle}>
          <button style={controlButtonStyle} onClick={leaveCall}>
            Leave
          </button>
          <button style={controlButtonStyle} onClick={() => setChatOpen(!chatOpen)}>
            {chatOpen ? "Hide Chat" : "Show Chat"}
          </button>
        </div>
      </div>

      {chatOpen && (
        <div style={chatBoxStyle}>
          <div style={chatHeaderStyle}>Chat</div>
          <div style={chatMessagesStyle}>
            {messages.map((msg, i) => (
              <div key={i} style={messageStyle(msg.user === user.name)}>
                <div style={{ fontWeight: "bold", marginBottom: "2px" }}>{msg.user}</div>
                <div>{msg.message}</div>
                <div
                  style={{
                    fontSize: "10px",
                    textAlign: "right",
                    marginTop: "2px",
                    color: "#aaa",
                  }}
                >
                  {new Date(msg.time || Date.now()).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef}></div>
          </div>
          <div style={chatInputContainerStyle}>
            <input
              type="text"
              placeholder="Type a message"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              style={chatInputStyle}
            />
            <button style={chatButtonStyle} onClick={sendMessage}>
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoCall;
