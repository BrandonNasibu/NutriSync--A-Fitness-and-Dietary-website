import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const ChatBot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  // Add initial welcome message when component mounts
  useEffect(() => {
    const loggedUser = localStorage.getItem("user");
    if (loggedUser) {
      const parsedUser = JSON.parse(loggedUser);
      setUser(parsedUser);
      
      // Add welcome message
      const welcomeMessage = {
        sender: "bot",
        text: `Hello ${parsedUser.username}! I'm your NutriSync assistant. I can help with workout routines and meal plans specific to Kenya based on your preferences. What would you like to know about today?`,
        timestamp: new Date().toISOString()
      };
      setMessages([welcomeMessage]);
    } else {
      navigate("/login");
    }
  }, [navigate]);

  // Auto-scroll to bottom of chat when new messages are added
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
  };

  const sendMessage = async (messageText) => {
    if (!messageText.trim() || !user || loading) return;
    
    // Add user message to chat
    const userMessage = {
      sender: "user",
      text: messageText,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);
    
    try {
      const response = await fetch("http://localhost/nutrisync.api/chatbot.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userId: user.id,
          message: messageText
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Add bot response to chat
        const botResponse = {
          sender: "bot",
          text: data.response,
          timestamp: new Date().toISOString()
        };
        
        // Short delay to make the conversation feel more natural
        setTimeout(() => {
          setMessages(prev => [...prev, botResponse]);
          setLoading(false);
        }, 500);
      } else {
        // Add error message
        const errorMessage = {
          sender: "bot",
          text: "Sorry, I'm having trouble responding right now. Please try again later.",
          timestamp: new Date().toISOString(),
          isError: true
        };
        
        setMessages(prev => [...prev, errorMessage]);
        setLoading(false);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      
      // Add error message
      const errorMessage = {
        sender: "bot",
        text: "Sorry, I couldn't send your message due to a network error. Please check your connection and try again.",
        timestamp: new Date().toISOString(),
        isError: true
      };
      
      setMessages(prev => [...prev, errorMessage]);
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent page refresh
    sendMessage(input);
  };

  // New function to handle suggestion clicks
  const handleSuggestionClick = (suggestionText) => {
    setInput(suggestionText); // Set the input text
    
    // Using setTimeout to allow state update before sending
    setTimeout(() => {
      sendMessage(suggestionText);
    }, 10);
  };

  const formatMessage = (text) => {
    // Convert line breaks to <br> tags
    return text.split('\n').map((line, i) => (
      <React.Fragment key={i}>
        {line}
        {i < text.split('\n').length - 1 && <br />}
      </React.Fragment>
    ));
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>NutriSync AI Assistant</h1>
        <p>Get personalized workout and nutrition recommendations for Kenya</p>
      </div>
      
      <div style={styles.chatContainer}>
        <div style={styles.messageList}>
          {messages.map((msg, index) => (
            <div 
              key={index} 
              style={{
                ...styles.messageItem,
                ...(msg.sender === "user" ? styles.userMessage : styles.botMessage),
                ...(msg.isError ? styles.errorMessage : {})
              }}
            >
              <div style={styles.messageContent}>
                {formatMessage(msg.text)}
              </div>
              <div style={styles.timestamp}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))}
          
          {loading && (
            <div style={styles.loadingIndicator}>
              <div style={styles.typingDot}></div>
              <div style={styles.typingDot}></div>
              <div style={styles.typingDot}></div>
            </div>
          )}
          
          <div ref={messagesEndRef} /> {/* Scroll anchor */}
        </div>
        
        <form onSubmit={handleSubmit} style={styles.inputForm}>
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder="Ask about workouts or nutrition in Kenya..."
            style={styles.textInput}
            disabled={loading}
          />
          <button 
            type="submit" 
            style={styles.sendButton}
            disabled={loading || !input.trim()}
          >
            Send
          </button>
        </form>
      </div>
      
      <div style={styles.suggestions}>
        <h3>Suggested Questions</h3>
        <div style={styles.suggestionButtons}>
          <button 
            onClick={() => handleSuggestionClick("What are some good bodyweight workouts I can do at home in Kenya?")}
            style={styles.suggestionButton}
            type="button" // Explicitly set as button type
          >
            Home workouts for Kenya
          </button>
          <button 
            onClick={() => handleSuggestionClick("What local Kenyan foods are best for my fitness goals?")}
            style={styles.suggestionButton}
            type="button" // Explicitly set as button type
          >
            Best local foods for fitness
          </button>
          <button 
            onClick={() => handleSuggestionClick("How should I adjust my workouts during the rainy season in Kenya?")}
            style={styles.suggestionButton}
            type="button" // Explicitly set as button type
          >
            Rainy season workout adjustments
          </button>
          <button 
            onClick={() => handleSuggestionClick("Suggest a meal plan using common Kenyan foods for my diet type.")}
            style={styles.suggestionButton}
            type="button" // Explicitly set as button type
          >
            Kenyan meal plan suggestions
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "800px",
    margin: "0 auto",
    padding: "20px",
  },
  header: {
    textAlign: "center",
    marginBottom: "20px",
  },
  chatContainer: {
    display: "flex",
    flexDirection: "column",
    height: "500px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    overflow: "hidden",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  messageList: {
    flex: 1,
    overflowY: "auto",
    padding: "16px",
    backgroundColor: "#f5f5f5",
  },
  messageItem: {
    maxWidth: "80%",
    padding: "10px 14px",
    borderRadius: "12px",
    marginBottom: "10px",
    position: "relative",
    wordWrap: "break-word",
  },
  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: "#007bff",
    color: "white",
    marginLeft: "auto",
  },
  botMessage: {
    alignSelf: "flex-start",
    backgroundColor: "white",
    color: "#333",
    border: "1px solid #e0e0e0",
  },
  errorMessage: {
    backgroundColor: "#ffebee",
    border: "1px solid #ffcdd2",
    color: "#c62828",
  },
  messageContent: {
    lineHeight: 1.5,
  },
  timestamp: {
    fontSize: "0.7rem",
    color: "#aaa",
    marginTop: "5px",
    textAlign: "right",
  },
  inputForm: {
    display: "flex",
    padding: "10px",
    borderTop: "1px solid #ddd",
    backgroundColor: "white",
  },
  textInput: {
    flex: 1,
    padding: "10px 14px",
    border: "1px solid #ddd",
    borderRadius: "20px",
    fontSize: "14px",
    outline: "none",
  },
  sendButton: {
    marginLeft: "10px",
    padding: "0 20px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "20px",
    fontSize: "14px",
    cursor: "pointer",
    outline: "none",
  },
  loadingIndicator: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "10px",
  },
  typingDot: {
    width: "8px",
    height: "8px",
    margin: "0 2px",
    borderRadius: "50%",
    backgroundColor: "#aaa",
    animation: "typingAnimation 1s infinite ease-in-out",
    animationDelay: props => `${props * 0.2}s`,
  },
  suggestions: {
    marginTop: "20px",
    padding: "15px",
    backgroundColor: "#f9f9f9",
    borderRadius: "8px",
    border: "1px solid #eee",
  },
  suggestionButtons: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "10px",
  },
  suggestionButton: {
    padding: "8px 12px",
    backgroundColor: "#e9f7ef",
    border: "1px solid #d5e9dd",
    borderRadius: "20px",
    color: "#28a745",
    cursor: "pointer",
    fontSize: "13px",
  },
};

export default ChatBot;