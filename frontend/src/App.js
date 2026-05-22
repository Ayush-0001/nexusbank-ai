import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { 
  Building2, 
  UploadCloud, 
  Send, 
  User, 
  Bot, 
  FileText, 
  ShieldCheck 
} from "lucide-react";
import "./App.css";

function App() {
  const [input, setInput] = useState("");
  const [chat, setChat] = useState([
    {
      role: "assistant",
      content: "Hello! I am your AI Banking Assistant. I can help you with loans, credit cards, policies, and FAQs. How can I assist you today?"
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [isError, setIsError] = useState(false);
  
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat, isTyping]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf" && file.type !== "text/plain") {
      setIsError(true);
      setUploadStatus("Only PDF and TXT allowed.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploadStatus("Uploading & indexing...");
    setIsError(false);

    try {
      const res = await axios.post("http://localhost:5000/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setUploadStatus(res.data.message);
      setIsError(false);
    } catch (err) {
      console.error(err);
      setIsError(true);
      setUploadStatus(err.response?.data?.error || "Upload failed");
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = input.trim();
    setInput("");
    
    // Add user message to UI
    const updatedChat = [...chat, { role: "user", content: userMsg }];
    setChat(updatedChat);
    setIsTyping(true);

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          history: updatedChat.slice(0, -1),
          stream: true
        })
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiText = "";

      // Add an empty assistant message that we'll fill progressively
      const streamChat = [...updatedChat, { role: "assistant", content: "" }];
      setChat(streamChat);
      setIsTyping(false); // Hide typing dots, we're now streaming real text

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const rawChunk = decoder.decode(value, { stream: true });
        const lines = rawChunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const payload = line.slice(6);
            if (payload === "[DONE]") break;
            try {
              const parsed = JSON.parse(payload);
              aiText += parsed.text;
              // Update the last message in chat with accumulated text
              setChat(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: "assistant", content: aiText };
                return updated;
              });
            } catch (e) {
              // skip unparseable lines
            }
          }
        }
      }

    } catch (err) {
      console.error(err);
      setChat(prev => [...prev, { 
        role: "assistant", 
        content: "I'm sorry, I'm experiencing connectivity issues to the banking servers." 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="app-container">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <Building2 size={28} className="brand-icon" />
          <h1>NexusBank AI</h1>
        </div>

        <div className="upload-section" onClick={triggerFileInput}>
          <UploadCloud size={32} className="upload-icon mx-auto" />
          <div className="upload-text">Upload Knowledge Document</div>
          <button className="upload-btn">Select File</button>
          <input 
            type="file" 
            className="file-input" 
            ref={fileInputRef}
            accept=".pdf,.txt" 
            onChange={handleFileChange} 
          />
          {uploadStatus && (
            <div className={`upload-status ${isError ? 'error' : ''}`}>
              {uploadStatus}
            </div>
          )}
        </div>

        <div className="mt-8">
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
            <ShieldCheck size={16} />
            <span>Secure Enterprise RAG</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <FileText size={16} />
            <span>PDF & TXT Supported</span>
          </div>
        </div>

        <div className="sidebar-footer">
          Banking Support Assistant v2.0
        </div>
      </aside>

      {/* MAIN CHAT */}
      <main className="main-chat">
        <header className="chat-header">
          <h2>Support Assistant</h2>
          <div className="status-badge">
            <div className="status-dot"></div>
            Online
          </div>
        </header>

        <div className="chat-history">
          {chat.map((msg, idx) => (
            <div key={idx} className={`message-wrapper ${msg.role}`}>
              <div className={`avatar ${msg.role}`}>
                {msg.role === "user" ? <User size={20} /> : <Bot size={20} />}
              </div>
              <div className="message-content">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="message-wrapper assistant">
              <div className="avatar assistant">
                <Bot size={20} />
              </div>
              <div className="message-content typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="input-container">
          <div className="input-box">
            <input
              type="text"
              value={input}
              placeholder="Ask about loans, credit cards, or policies..."
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              disabled={isTyping}
            />
            <button 
              className="send-btn" 
              onClick={sendMessage}
              disabled={!input.trim() || isTyping}
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
