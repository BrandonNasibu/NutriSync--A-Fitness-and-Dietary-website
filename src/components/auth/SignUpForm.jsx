import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const SignUpForm = () => {
  const [formData, setFormData] = useState({ 
    username: "", 
    email: "", 
    password: "", 
    fitnessGoals: [], 
    dietType: "Omnivore" 
  });

  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFitnessChange = (e) => {
    const { value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      fitnessGoals: checked 
        ? [...prev.fitnessGoals, value] 
        : prev.fitnessGoals.filter(goal => goal !== value)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      console.log("Sending signup request:", { 
        username: formData.username,
        email: formData.email,
        fitnessGoals: formData.fitnessGoals,
        dietType: formData.dietType
      });

      const response = await fetch("http://localhost/nutrisync.api/register.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      // Log the raw response for debugging
      const responseText = await response.text();
      console.log("Raw signup response:", responseText);

      // Parse the response text as JSON
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Error parsing JSON response:", parseError);
        setError("Invalid server response. Please try again.");
        setLoading(false);
        return;
      }

      if (!data.success) {
        setError(data.error || "Signup failed. Please try again.");
      } else {
        setSuccess("Signup successful! Redirecting to login...");
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (error) {
      console.error("Signup error:", error);
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.formContainer}>
      <h2>Sign Up</h2>
      
      {error && (
        <div style={styles.errorMessage}>
          {error}
        </div>
      )}
      
      {success && (
        <div style={styles.successMessage}>
          {success}
        </div>
      )}
      
      <form onSubmit={handleSubmit} style={styles.form}>
        <input 
          name="username" 
          placeholder="Username" 
          value={formData.username}
          onChange={handleChange} 
          style={styles.input} 
          required 
          disabled={loading}
        />
        
        <input 
          name="email" 
          placeholder="Email" 
          type="email" 
          value={formData.email}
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

        <h3 style={styles.sectionTitle}>Fitness Goals:</h3>
        <div style={styles.checkboxContainer}>
          {["Improve Cardio", "Power-lifting", "Gain Muscle", "Weight Loss"].map((goal) => (
            <label key={goal} style={styles.checkboxLabel}>
              <input 
                type="checkbox" 
                value={goal} 
                checked={formData.fitnessGoals.includes(goal)}
                onChange={handleFitnessChange} 
                disabled={loading}
              /> 
              {goal}
            </label>
          ))}
        </div>

        <h3 style={styles.sectionTitle}>Diet Type:</h3>
        <select 
          name="dietType" 
          value={formData.dietType} 
          onChange={handleChange} 
          style={styles.select} 
          required
          disabled={loading}
        >
          <option value="Omnivore">Omnivore</option>
          <option value="Vegetarian">Vegetarian</option>
          <option value="Vegan">Vegan</option>
          <option value="Keto">Keto</option>
          <option value="Paleo">Paleo</option>
        </select>

        <button 
          type="submit" 
          style={styles.button}
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Register"}
        </button>
      </form>
      
      <p>
        Already have an account? {" "}
        <button 
          onClick={() => navigate("/login")} 
          style={styles.linkButton}
          disabled={loading}
        >
          Log In
        </button>
      </p>
    </div>
  );
};

const styles = {
  formContainer: {
    maxWidth: "400px",
    margin: "2rem auto",
    padding: "1.5rem",
    border: "1px solid #ccc",
    borderRadius: "8px",
    textAlign: "center",
    backgroundColor: "white",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  form: {
    display: "flex",
    flexDirection: "column",
  },
  input: {
    margin: "0.5rem 0",
    padding: "0.75rem",
    width: "100%",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "16px",
  },
  select: {
    margin: "0.5rem 0",
    padding: "0.75rem",
    width: "100%",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "16px",
  },
  checkboxContainer: {
    textAlign: "left",
    marginBottom: "1rem",
  },
  checkboxLabel: {
    display: "block",
    margin: "0.5rem 0",
    fontSize: "16px",
  },
  sectionTitle: {
    textAlign: "left",
    marginTop: "1rem",
    marginBottom: "0.5rem",
    fontSize: "18px",
  },
  button: {
    padding: "0.75rem",
    marginTop: "1.5rem",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold",
  },
  linkButton: {
    background: "none",
    color: "#007bff",
    border: "none",
    cursor: "pointer",
    textDecoration: "underline",
    fontSize: "16px",
  },
  errorMessage: {
    color: "#dc3545",
    backgroundColor: "#f8d7da",
    padding: "10px",
    borderRadius: "4px",
    marginBottom: "1rem",
    fontSize: "14px",
  },
  successMessage: {
    color: "#28a745",
    backgroundColor: "#d4edda",
    padding: "10px",
    borderRadius: "4px",
    marginBottom: "1rem",
    fontSize: "14px",
  },
};

export default SignUpForm;