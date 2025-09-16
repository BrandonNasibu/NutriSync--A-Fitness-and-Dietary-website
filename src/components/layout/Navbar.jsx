import React from "react";
import { Link, useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav style={styles.navbar}>
      <div style={styles.leftSection}>
        <Link to="/" style={styles.brand}>NutriSync</Link>
        <Link to="/dashboard" style={styles.navLink}>Dashboard</Link>
        <Link to="/explore" style={styles.navLink}>Explore</Link>
        {user && (
          <Link to="/chat" style={{...styles.navLink, ...styles.chatLink}}>
            <span style={styles.chatIcon}>💬</span> AI Assistant
          </Link>
        )}
      </div>
      <div style={styles.rightSection}>
        {user ? (
          <>
            <Link to="/profile" style={styles.navLink}>Profile</Link>
            <button onClick={handleLogout} style={styles.logoutButton}>Logout</button>
          </>
        ) : (
          <Link to="/login" style={styles.navLink}>Login</Link>
        )}
      </div>
    </nav>
  );
};

const styles = {
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1rem 2rem",
    backgroundColor: "#333",
    color: "white",
  },
  leftSection: {
    display: "flex",
    alignItems: "center",
  },
  brand: {
    color: "white",
    fontSize: "1.5rem",
    fontWeight: "bold",
    textDecoration: "none",
    marginRight: "1.5rem",
  },
  navLink: {
    color: "white",
    textDecoration: "none",
    marginRight: "1.5rem",
    fontSize: "1rem",
  },
  chatLink: {
    display: "flex",
    alignItems: "center",
    backgroundColor: "#28a745",
    padding: "5px 10px",
    borderRadius: "15px",
    transition: "background-color 0.3s",
    "&:hover": {
      backgroundColor: "#218838",
    },
  },
  chatIcon: {
    marginRight: "5px",
  },
  rightSection: {
    display: "flex",
    alignItems: "center",
  },
  logoutButton: {
    backgroundColor: "red",
    color: "white",
    border: "none",
    padding: "0.5rem 1rem",
    cursor: "pointer",
    fontSize: "1rem",
  },
};

export default Navbar;