// src/components/layout/Footer.jsx
import React from "react";

const Footer = () => {
  return (
    <footer style={styles.footer}>
      <p>© 2025 NutriSync. All rights reserved.</p>
    </footer>
  );
};

const styles = {
  footer: {
    textAlign: "center",
    backgroundColor: "#f0f0f0",
    padding: "1rem",
    marginTop: "2rem",
  },
};

export default Footer;
