import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const LoginForm = () => {
  const [formData, setFormData] = useState({ identifier: "", password: "" });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      console.log("Sending login request:", { identifier: formData.identifier });
      
      const response = await fetch("http://localhost/nutrisync.api/login.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      // Log the raw response for debugging
      const responseText = await response.text();
      console.log("Raw login response:", responseText);

      // Parse the response text as JSON
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Error parsing response:", parseError);
        setError("Invalid server response. Please try again.");
        setLoading(false);
        return;
      }

      if (!response.ok) {
        setError(data.error || "Login failed.");
      } else {
        setSuccess("Login successful! Redirecting...");
        localStorage.setItem("user", JSON.stringify(data.user));
        setTimeout(() => navigate("/"), 2000);
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Login</h2>
        {error && <p style={styles.error}>{error}</p>}
        {success && <p style={styles.success}>{success}</p>}
        <form onSubmit={handleSubmit} style={styles.form}>
          <input 
            name="identifier" 
            placeholder="Email or Username" 
            value={formData.identifier}
            onChange={handleChange} 
            style={styles.input} 
            required 
            disabled={loading}
          />
          <input 
            name="password" 
            placeholder="Password" 
            type="password" 
            value={formData.password}
            onChange={handleChange} 
            style={styles.input} 
            required 
            disabled={loading}
          />
          <button 
            type="submit" 
            style={styles.button}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>
        <p style={styles.text}>
          Don't have an account?{" "}
          <button 
            onClick={() => navigate("/signup")} 
            style={styles.linkButton}
            disabled={loading}
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    backgroundColor: "#f4f4f4",
  },
  card: {
    backgroundColor: "white",
    padding: "2rem",
    borderRadius: "8px",
    boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
    textAlign: "center",
    maxWidth: "400px",
    width: "100%",
  },
  title: {
    marginBottom: "1rem",
    fontSize: "24px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
  },
  input: {
    margin: "0.5rem 0",
    padding: "0.75rem",
    border: "1px solid #ccc",
    borderRadius: "5px",
    width: "100%",
  },
  button: {
    padding: "0.75rem",
    marginTop: "1rem",
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  text: {
    marginTop: "1rem",
    fontSize: "14px",
  },
  linkButton: {
    background: "none",
    color: "#007bff",
    border: "none",
    cursor: "pointer",
    textDecoration: "underline",
  },
  error: {
    color: "red",
    fontSize: "14px",
    backgroundColor: "#ffebee",
    padding: "10px",
    borderRadius: "4px",
    marginBottom: "10px",
  },
  success: {
    color: "green",
    fontSize: "14px",
    backgroundColor: "#e8f5e9",
    padding: "10px",
    borderRadius: "4px",
    marginBottom: "10px",
  },
};

export default LoginForm;