// client/src/App.js
import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import "./App.css";

const SOCKET_SERVER_URL = "http://localhost:4000";
const socket = io(SOCKET_SERVER_URL);

function App() {
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    socket.on("message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => {
      socket.off("message");
    };
  }, []);

  useEffect(() => {
    // auto-scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const joinChat = () => {
    if (!username.trim()) return alert("Enter a name");
    socket.emit("join", username.trim());
    setJoined(true);
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    socket.emit("sendMessage", { user: username, text: message.trim() });
    setMessage("");
  };

  return (
    <div className="chat-container">
      <h2>Real-Time Chat</h2>

      {!joined ? (
        <div className="join-area">
          <input
            placeholder="Enter your name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button onClick={joinChat}>Join</button>
        </div>
      ) : (
        <>
          <div className="chat-window">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`chat-message ${m.user === username ? "me" : ""}`}
              >
                <strong>{m.user}</strong> [{m.time}]: {m.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="input-area">
            <input
              placeholder="Type your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button onClick={sendMessage}>Send</button>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
