import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [recommendedWorkouts, setRecommendedWorkouts] = useState([]);
  const [recommendedDiets, setRecommendedDiets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedGoal, setSelectedGoal] = useState("");
  const [addingToast, setAddingToast] = useState(null);

  // Load user data and recommendations on component mount
  useEffect(() => {
    // Initial load of user data
    loadUserAndRecommendations();
  }, []);

  const loadUserAndRecommendations = () => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      // Check for fitness goals and diet type (handle both naming conventions)
      const goals = parsedUser.fitness_goals || parsedUser.fitnessGoals;
      const dietType = parsedUser.diet_type || parsedUser.dietType;
      
      if (goals && dietType) {
        fetchRecommendations(goals, dietType);
      }
    }
  };

  const fetchRecommendations = async (fitnessGoals, dietType) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log("Fetching recommendations with:", { 
        fitnessGoal: fitnessGoals, 
        dietType: dietType 
      });

      const response = await fetch("http://localhost/nutrisync.api/getRecommendations.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          fitnessGoal: fitnessGoals,
          dietType: dietType 
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Recommendations received:", data);

      if (data.error) {
        setError(data.error);
        return;
      }

      if (data.workouts) {
        setRecommendedWorkouts(data.workouts);
      } else {
        setRecommendedWorkouts([]);
      }
      
      if (data.diets) {
        setRecommendedDiets(data.diets);
      } else {
        setRecommendedDiets([]);
      }
      
      if (data.selectedGoal) {
        setSelectedGoal(data.selectedGoal);
      }
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      setError("Failed to load recommendations. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const refreshRecommendations = () => {
    // Get the latest user data from localStorage
    const latestUserData = localStorage.getItem("user");
    if (!latestUserData) {
      setError("You must be logged in to get recommendations.");
      return;
    }
    
    try {
      // Parse the latest user data
      const latestUser = JSON.parse(latestUserData);
      
      // Update the user state with the latest data
      setUser(latestUser);
      
      // Handle both naming conventions for robustness
      const goals = latestUser.fitness_goals || latestUser.fitnessGoals;
      const dietType = latestUser.diet_type || latestUser.dietType;
      
      if (goals && dietType) {
        fetchRecommendations(goals, dietType);
      } else {
        setError("Please update your profile with fitness goals and diet type to get recommendations.");
      }
    } catch (error) {
      console.error("Error parsing user data:", error);
      setError("There was a problem getting your latest profile data. Please try logging in again.");
    }
  };

  const addToDashboard = async (name, type) => {
    if (!user || !user.id) {
      setError("You must be logged in to add items to your dashboard.");
      return;
    }

    try {
      const response = await fetch("http://localhost/nutrisync.api/addSelection.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          type: type, // 'workout' or 'meal'
          name: name
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }

      const result = await response.json();
      
      // Show toast message
      setAddingToast({
        message: result.duplicate 
          ? "Already in your dashboard" 
          : "Added to your dashboard!",
        type: result.duplicate ? "info" : "success"
      });
      
      // Hide toast after 3 seconds
      setTimeout(() => {
        setAddingToast(null);
      }, 3000);
      
    } catch (error) {
      console.error("Error adding to dashboard:", error);
      setAddingToast({
        message: "Failed to add to dashboard. Please try again.",
        type: "error"
      });
      
      setTimeout(() => {
        setAddingToast(null);
      }, 3000);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Welcome to NutriSync</h1>
      
      {user ? (
        <div style={styles.userContent}>
          <h2 style={styles.greeting}>Hello, {user.username}!</h2>
          
          {loading && <p style={styles.loadingText}>Loading your personalized recommendations...</p>}
          {error && <p style={styles.errorText}>{error}</p>}

          <div style={styles.refreshSection}>
            <button 
              onClick={refreshRecommendations} 
              style={styles.refreshButton}
              disabled={loading}
            >
              {loading ? "Loading..." : "Get New Recommendations"}
            </button>
          </div>

          <div style={styles.recommendationsContainer}>
            {/* Fitness Recommendations */}
            <div style={styles.recommendationBox}>
              <h3 style={styles.sectionTitle}>
                Your Fitness Plan {selectedGoal ? `for ${selectedGoal}` : ""}
              </h3>
              
              {recommendedWorkouts.length > 0 ? (
                <ul style={styles.recommendationList}>
                  {recommendedWorkouts.map((workout, index) => (
                    <li key={index} style={styles.recommendationItem}>
                      <div style={styles.recommendationContent}>
                        <span style={styles.itemNumber}>{index + 1}.</span> {workout}
                      </div>
                      <button 
                        onClick={() => addToDashboard(workout, 'workout')} 
                        style={styles.addButton}
                        title="Add to Dashboard"
                      >
                        + Add
                      </button>
                    </li>
                  ))}
                </ul>
              ) : !loading && (
                <div style={styles.emptyState}>
                  <p>No fitness recommendations available.</p>
                  {!user.fitness_goals && !user.fitnessGoals && (
                    <button 
                      onClick={() => navigate("/settings")} 
                      style={styles.updateProfileButton}
                    >
                      Update Profile
                    </button>
                  )}
                </div>
              )}
              
              <button 
                onClick={() => navigate("/explore")} 
                style={styles.exploreButton}
              >
                Explore More Workouts
              </button>
            </div>

            {/* Diet Recommendations */}
            <div style={styles.recommendationBox}>
              <h3 style={styles.sectionTitle}>
                Your Diet Plan for {user.diet_type || user.dietType || "Your Diet Type"}
              </h3>
              
              {recommendedDiets.length > 0 ? (
                <ul style={styles.recommendationList}>
                  {recommendedDiets.map((diet, index) => (
                    <li key={index} style={styles.recommendationItem}>
                      <div style={styles.recommendationContent}>
                        <span style={styles.itemNumber}>{index + 1}.</span> {diet}
                      </div>
                      <button 
                        onClick={() => addToDashboard(diet, 'meal')} 
                        style={styles.addButton}
                        title="Add to Dashboard"
                      >
                        + Add
                      </button>
                    </li>
                  ))}
                </ul>
              ) : !loading && (
                <div style={styles.emptyState}>
                  <p>No diet recommendations available.</p>
                  {!user.diet_type && !user.dietType && (
                    <button 
                      onClick={() => navigate("/settings")} 
                      style={styles.updateProfileButton}
                    >
                      Update Profile
                    </button>
                  )}
                </div>
              )}
              
              <button 
                onClick={() => navigate("/explore")} 
                style={styles.exploreButton}
              >
                Explore More Meal Plans
              </button>
            </div>
          </div>
          
          <div style={styles.dashboardLink}>
            <p>Visit your dashboard for more detailed tracking and planning</p>
            <button 
              onClick={() => navigate("/dashboard")} 
              style={styles.dashboardButton}
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      ) : (
        <div style={styles.authButtons}>
          <p style={styles.introText}>
            Join NutriSync to get personalized fitness and nutrition recommendations 
            tailored to your goals, diet preferences, and local environment.
          </p>
          <button onClick={() => navigate("/login")} style={styles.loginButton}>
            Log In
          </button>
          <button onClick={() => navigate("/signup")} style={styles.signupButton}>
            Sign Up
          </button>
        </div>
      )}
      
      {/* Toast for add to dashboard feedback */}
      {addingToast && (
        <div 
          style={{
            ...styles.toast,
            ...(addingToast.type === 'success' ? styles.toastSuccess : 
               addingToast.type === 'error' ? styles.toastError : 
               styles.toastInfo)
          }}
        >
          {addingToast.message}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "1000px",
    margin: "2rem auto",
    padding: "0 1rem",
    textAlign: "center",
    position: "relative", // For toast positioning
  },
  title: {
    fontSize: "2.5rem",
    color: "#333",
    marginBottom: "1.5rem",
  },
  greeting: {
    fontSize: "1.8rem",
    color: "#444",
    marginBottom: "2rem",
  },
  userContent: {
    textAlign: "center",
  },
  loadingText: {
    color: "#666",
    fontStyle: "italic",
  },
  refreshSection: {
    marginBottom: "2rem",
  },
  refreshButton: {
    backgroundColor: "#ff9800",
    color: "white",
    border: "none",
    padding: "0.75rem 1.5rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "1rem",
    fontWeight: "bold",
  },
  recommendationsContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "2rem",
    marginBottom: "2rem",
  },
  recommendationBox: {
    flex: "1 1 45%",
    minWidth: "300px",
    padding: "1.5rem",
    backgroundColor: "#f9f9f9",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  sectionTitle: {
    fontSize: "1.4rem",
    marginBottom: "1rem",
    color: "#333",
    borderBottom: "2px solid #28a745",
    paddingBottom: "0.5rem",
  },
  recommendationList: {
    listStyleType: "none",
    padding: "0",
    textAlign: "left",
  },
  recommendationItem: {
    padding: "0.75rem",
    borderBottom: "1px solid #eee",
    fontSize: "1.1rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  recommendationContent: {
    display: "flex",
    alignItems: "flex-start",
    flex: 1,
  },
  itemNumber: {
    fontWeight: "bold",
    marginRight: "0.5rem",
    color: "#28a745",
  },
  addButton: {
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
    padding: "0.25rem 0.5rem",
    fontSize: "0.8rem",
    cursor: "pointer",
    marginLeft: "0.5rem",
  },
  emptyState: {
    padding: "1rem",
    backgroundColor: "#f5f5f5",
    borderRadius: "4px",
    marginBottom: "1rem",
  },
  updateProfileButton: {
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    padding: "0.5rem 1rem",
    borderRadius: "4px",
    marginTop: "0.5rem",
    cursor: "pointer",
  },
  exploreButton: {
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    padding: "0.5rem 1rem",
    borderRadius: "4px",
    marginTop: "1rem",
    cursor: "pointer",
    fontSize: "0.9rem",
  },
  dashboardLink: {
    marginTop: "2rem",
    padding: "1rem",
    backgroundColor: "#e9f7ef",
    borderRadius: "8px",
  },
  dashboardButton: {
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    padding: "0.75rem 1.5rem",
    borderRadius: "4px",
    marginTop: "0.5rem",
    cursor: "pointer",
    fontSize: "1.1rem",
  },
  authButtons: {
    marginTop: "2rem",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  introText: {
    fontSize: "1.2rem",
    lineHeight: "1.6",
    marginBottom: "2rem",
    maxWidth: "700px",
  },
  loginButton: {
    padding: "0.75rem 2rem",
    margin: "0.5rem",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "1.1rem",
    width: "200px",
  },
  signupButton: {
    padding: "0.75rem 2rem",
    margin: "0.5rem",
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "1.1rem",
    width: "200px",
  },
  errorText: {
    color: "red",
    margin: "1rem 0",
    padding: "0.5rem",
    backgroundColor: "#ffebee",
    borderRadius: "4px",
  },
  toast: {
    position: "fixed",
    bottom: "2rem",
    left: "50%",
    transform: "translateX(-50%)",
    padding: "0.75rem 1.5rem",
    borderRadius: "4px",
    color: "white",
    fontWeight: "bold",
    boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
    zIndex: 1000,
    minWidth: "200px",
    textAlign: "center",
  },
  toastSuccess: {
    backgroundColor: "#28a745",
  },
  toastError: {
    backgroundColor: "#dc3545",
  },
  toastInfo: {
    backgroundColor: "#17a2b8",
  },
};

export default Home;