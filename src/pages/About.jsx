// src/pages/About.jsx
import React from "react";

const About = () => {
  return (
    <div style={styles.container}>
      <h2>About Our Fitness App</h2>
      <p>
        This web-based solution provides adaptive meal plans and personalized
        workouts based on user preferences, regional factors, and even the
        changing seasons.
      </p>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "600px",
    margin: "2rem auto",
    textAlign: "center",
  },
};

export default About;
