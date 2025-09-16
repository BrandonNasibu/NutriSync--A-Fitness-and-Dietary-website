import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Settings = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({ 
    username: "", 
    email: "", 
    password: "", 
    fitnessGoals: [], 
    dietType: "Omnivore" 
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loggedUser = localStorage.getItem("user");
    if (loggedUser) {
      const parsedUser = JSON.parse(loggedUser);
      setUser(parsedUser);
      setFormData({ 
        username: parsedUser.username, 
        email: parsedUser.email, 
        password: "", 
        fitnessGoals: parsedUser.fitness_goals ? parsedUser.fitness_goals.split(",").map(goal => goal.trim()) : [], 
        dietType: parsedUser.diet_type || "Omnivore"
      });
    }
  }, []);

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
    setMessage("");
    setError(null);
    setLoading(true);

    // Create data payload
    const payload = { 
      id: user.id, 
      username: formData.username,
      email: formData.email,
      fitnessGoals: formData.fitnessGoals.join(","), 
      dietType: formData.dietType
    };

    // Only include password if it's not empty
    if (formData.password) {
      payload.password = formData.password;
    }

    console.log("Sending profile update with data:", {
      ...payload,
      password: payload.password ? "[REDACTED]" : undefined
    });

    try {
      const response = await fetch("http://localhost/nutrisync.api/updateUser.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      // Log the raw response for debugging
      const responseText = await response.text();
      console.log("Raw response:", responseText);

      // Parse the response
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Error parsing JSON response:", parseError);
        setError("Server returned an invalid response. Please try again.");
        setLoading(false);
        return;
      }
      
      if (data.success) {
        setMessage("Profile updated successfully!");
        
        // Update user in localStorage
        const updatedUser = {
          ...user,
          username: formData.username,
          email: formData.email,
          fitness_goals: formData.fitnessGoals.join(","),
          diet_type: formData.dietType,
          // Don't update password in the user object
        };
        
        // If the API returned user data, use that instead
        if (data.user) {
          updatedUser.username = data.user.username;
          updatedUser.email = data.user.email;
          updatedUser.fitness_goals = data.user.fitness_goals;
          updatedUser.diet_type = data.user.diet_type;
        }
        
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
        
        console.log("Updated user data in localStorage:", updatedUser);
      } else {
        setError(data.error || "Update failed due to an unknown error.");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      setError("Update failed due to a network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div style={styles.container}>
      <h1>Settings</h1>
      
      {message && (
        <div style={styles.successMessage}>
          {message}
        </div>
      )}
      
      {error && (
        <div style={styles.errorMessage}>
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Username:</label>
          <input 
            name="username" 
            value={formData.username} 
            onChange={handleChange} 
            style={styles.input} 
            required 
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Email:</label>
          <input 
            name="email" 
            type="email" 
            value={formData.email} 
            onChange={handleChange} 
            style={styles.input} 
            required 
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>New Password:</label>
          <input 
            name="password" 
            type="password" 
            value={formData.password}
            placeholder="Enter new password" 
            onChange={handleChange} 
            style={styles.input} 
          />
          <p style={styles.passwordHint}>Leave blank to keep current password</p>
        </div>

        <div style={styles.formGroup}>
          <h3 style={styles.sectionTitle}>Fitness Goals:</h3>
          <div style={styles.checkboxGroup}>
            {["Improve Cardio", "Power-lifting", "Gain Muscle", "Weight Loss"].map((goal) => (
              <label key={goal} style={styles.checkboxLabel}>
                <input 
                  type="checkbox" 
                  value={goal} 
                  checked={formData.fitnessGoals.includes(goal)} 
                  onChange={handleFitnessChange} 
                /> 
                {goal}
              </label>
            ))}
          </div>
        </div>

        <div style={styles.formGroup}>
          <h3 style={styles.sectionTitle}>Diet Type:</h3>
          <select 
            name="dietType" 
            value={formData.dietType} 
            onChange={handleChange} 
            style={styles.select} 
            required
          >
            <option value="Omnivore">Omnivore</option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="Vegan">Vegan</option>
            <option value="Keto">Keto</option>
            <option value="Paleo">Paleo</option>
          </select>
        </div>

        <button 
          type="submit" 
          style={styles.button}
          disabled={loading}
        >
          {loading ? "Updating..." : "Update Profile"}
        </button>
      </form>
      
      <div style={styles.buttonGroup}>
        <button 
          onClick={() => navigate("/profile")} 
          style={styles.backButton}
        >
          Back to Profile
        </button>
        
        <button 
          onClick={() => navigate("/")} 
          style={styles.homeButton}
        >
          Go to Home
        </button>
        
        <button 
          onClick={handleLogout} 
          style={styles.logoutButton}
        >
          Logout
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "600px",
    margin: "2rem auto",
    padding: "20px",
    backgroundColor: "#ffffff",
    borderRadius: "8px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
  },
  form: {
    display: "flex",
    flexDirection: "column",
  },
  formGroup: {
    marginBottom: "1.5rem",
  },
  label: {
    display: "block",
    marginBottom: "0.5rem",
    fontWeight: "bold",
    textAlign: "left",
  },
  input: {
    width: "100%",
    padding: "10px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "16px",
  },
  sectionTitle: {
    fontSize: "18px",
    marginBottom: "10px",
    textAlign: "left",
  },
  select: {
    width: "100%",
    padding: "10px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "16px",
  },
  checkboxGroup: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    margin: "0.25rem 0",
    cursor: "pointer",
  },
  passwordHint: {
    fontSize: "14px",
    color: "#666",
    margin: "5px 0 0 0",
    textAlign: "left",
  },
  successMessage: {
    color: "#28a745",
    backgroundColor: "#d4edda",
    padding: "10px",
    borderRadius: "4px",
    marginBottom: "20px",
  },
  errorMessage: {
    color: "#dc3545",
    backgroundColor: "#f8d7da",
    padding: "10px",
    borderRadius: "4px",
    marginBottom: "20px",
  },
  button: {
    padding: "12px",
    margin: "1rem 0",
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold",
  },
  buttonGroup: {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "1rem",
  },
  backButton: {
    padding: "10px 16px",
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
  },
  homeButton: {
    padding: "10px 16px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
  },
  logoutButton: {
    padding: "10px 16px",
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
  },
};

export default Settings;