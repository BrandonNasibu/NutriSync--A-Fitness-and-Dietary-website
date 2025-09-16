import React from "react";
import ChatBot from "../components/ChatBot";

const ChatPage = () => {
  return (
    <div style={styles.container}>
      <div style={styles.infoSection}>
        <h2>AI Nutrition & Fitness Assistant</h2>
        <p>
          Chat with our AI assistant to get personalized fitness and nutrition
          recommendations tailored specifically for Kenya.
        </p>
        <div style={styles.featuresList}>
          <div style={styles.feature}>
            <div style={styles.featureIcon}>💪</div>
            <div style={styles.featureText}>
              <h3>Workout Recommendations</h3>
              <p>Get exercise routines that work with Kenya's climate and available resources</p>
            </div>
          </div>
          
          <div style={styles.feature}>
            <div style={styles.featureIcon}>🥗</div>
            <div style={styles.featureText}>
              <h3>Local Food Suggestions</h3>
              <p>Nutrition advice using foods commonly available in Kenyan markets</p>
            </div>
          </div>
          
          <div style={styles.feature}>
            <div style={styles.featureIcon}>🌧️</div>
            <div style={styles.featureText}>
              <h3>Seasonal Adaptations</h3>
              <p>Workout and diet plans that adapt to Kenya's dry and rainy seasons</p>
            </div>
          </div>
          
          <div style={styles.feature}>
            <div style={styles.featureIcon}>🏋️</div>
            <div style={styles.featureText}>
              <h3>Goal-Specific Plans</h3>
              <p>Personalized advice based on your fitness goals and dietary preferences</p>
            </div>
          </div>
        </div>
      </div>
      
      <div style={styles.chatbotContainer}>
        <ChatBot />
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "20px",
  },
  infoSection: {
    marginBottom: "30px",
    textAlign: "center",
  },
  featuresList: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
    marginTop: "30px",
  },
  feature: {
    display: "flex",
    alignItems: "flex-start",
    padding: "15px",
    backgroundColor: "#f9f9f9",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
    transition: "transform 0.2s",
    textAlign: "left",
    "&:hover": {
      transform: "translateY(-5px)",
    },
  },
  featureIcon: {
    fontSize: "24px",
    marginRight: "15px",
    backgroundColor: "#e9f7ef",
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    flex: 1,
  },
  chatbotContainer: {
    width: "100%",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
    borderRadius: "10px",
    overflow: "hidden",
    backgroundColor: "white",
  },
};

export default ChatPage;