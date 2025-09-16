import React, { useEffect, useState } from "react";
import MealPlanner from "./MealPlanner";
import WorkoutPlanner from "./WorkoutPlanner";

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [userSelections, setUserSelections] = useState({
    workouts: [],
    meals: [],
    statistics: { workoutsCompleted: 0, mealsLogged: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date()); // Track when data was last refreshed

  useEffect(() => {
    const loggedUser = localStorage.getItem("user");
    if (loggedUser) {
      const parsedUser = JSON.parse(loggedUser);
      setUser(parsedUser);
      fetchUserSelections(parsedUser.id);
    } else {
      setLoading(false);
    }
  }, [lastUpdated]); // Re-fetch when lastUpdated changes

  const fetchUserSelections = async (userId) => {
    try {
      setLoading(true);
      setError(null);

      console.log("Fetching user selections for user ID:", userId);
      const response = await fetch("http://localhost/nutrisync.api/getUserSelections.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }

      const data = await response.json();
      console.log("User selections received:", data);
      
      setUserSelections({
        workouts: data.workouts || [],
        meals: data.meals || [],
        statistics: data.statistics || { workoutsCompleted: 0, mealsLogged: 0 }
      });
    } catch (err) {
      console.error("Error fetching user selections:", err);
      setError("Failed to load your dashboard data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleCompletionToggle = async (id, type, completed) => {
    if (!user || !user.id) {
      console.error("No user found or missing user ID");
      return;
    }

    try {
      console.log(`Toggling ${type} with ID ${id} to ${completed ? 'completed' : 'not completed'}`);
      
      const response = await fetch("http://localhost/nutrisync.api/markAsCompleted.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          id,
          type,
          completed
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Server response:", result);
      
      if (result.success) {
        // Update the local state to reflect the change
        setUserSelections(prev => {
          let updatedItems;
          if (type === 'workout') {
            updatedItems = prev.workouts.map(item => 
              item.id === id ? { ...item, completed } : item
            );
            return {
              ...prev,
              workouts: updatedItems,
              statistics: result.statistics
            };
          } else { // meal
            updatedItems = prev.meals.map(item => 
              item.id === id ? { ...item, completed } : item
            );
            return {
              ...prev,
              meals: updatedItems,
              statistics: result.statistics
            };
          }
        });
        
        // IMPORTANT: Update user in localStorage with the new statistics
        const updatedUser = {
          ...user,
          statistics: result.statistics // Add statistics to user object
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
        
        // Trigger a refresh of the profile by updating lastUpdated
        setLastUpdated(new Date());
        
        console.log("Statistics updated:", result.statistics);
      } else {
        console.error("Update failed:", result.error);
        alert("Failed to update item. Please try again.");
      }
    } catch (err) {
      console.error(`Error updating ${type} completion:`, err);
      alert(`Failed to update ${type}. Please try again.`);
    }
  };

  const handleRefresh = () => {
    if (user) {
      fetchUserSelections(user.id);
      setLastUpdated(new Date());
    }
  };

  if (!user) {
    return (
      <div style={styles.container}>
        <h2>Please log in to view your dashboard</h2>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>Your Personal Dashboard</h2>
        <button onClick={handleRefresh} style={styles.refreshButton}>
          Refresh Dashboard
        </button>
      </div>
      
      {loading && <p style={styles.loadingText}>Loading your dashboard...</p>}
      {error && <p style={styles.errorText}>{error}</p>}
      
      <div style={styles.statisticsBox}>
        <h3>Your Progress</h3>
        <div style={styles.statsGrid}>
          <div style={styles.statItem}>
            <span style={styles.statNumber}>{userSelections.statistics.workoutsCompleted}</span>
            <span style={styles.statLabel}>Workouts Completed</span>
          </div>
          <div style={styles.statItem}>
            <span style={styles.statNumber}>{userSelections.statistics.mealsLogged}</span>
            <span style={styles.statLabel}>Meals Logged</span>
          </div>
        </div>
      </div>
      
      <div style={styles.section}>
        <WorkoutPlanner 
          workouts={userSelections.workouts} 
          onToggleCompletion={(id, completed) => handleCompletionToggle(id, 'workout', completed)} 
        />
      </div>
      
      <div style={styles.section}>
        <MealPlanner 
          meals={userSelections.meals} 
          onToggleCompletion={(id, completed) => handleCompletionToggle(id, 'meal', completed)} 
        />
      </div>
      
      {!loading && userSelections.workouts.length === 0 && userSelections.meals.length === 0 && (
        <div style={styles.emptyState}>
          <p>Your dashboard is empty. Add workouts and meals from the Home or Explore pages.</p>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "800px",
    margin: "2rem auto",
    padding: "0 1rem",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
    flexWrap: "wrap",
  },
  refreshButton: {
    padding: "0.5rem 1rem",
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  section: {
    marginBottom: "2rem",
  },
  statisticsBox: {
    backgroundColor: "#f8f9fa",
    padding: "1.5rem",
    borderRadius: "8px",
    marginBottom: "2rem",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  statsGrid: {
    display: "flex",
    justifyContent: "space-around",
    gap: "1rem",
    marginTop: "1rem",
  },
  statItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  statNumber: {
    fontSize: "2.5rem",
    fontWeight: "bold",
    color: "#28a745",
  },
  statLabel: {
    fontSize: "0.9rem",
    color: "#6c757d",
    marginTop: "0.5rem",
  },
  loadingText: {
    textAlign: "center",
    color: "#6c757d",
  },
  errorText: {
    color: "#dc3545",
    backgroundColor: "#f8d7da",
    padding: "0.75rem",
    borderRadius: "4px",
    marginBottom: "1rem",
  },
  emptyState: {
    textAlign: "center",
    padding: "2rem",
    backgroundColor: "#f8f9fa",
    borderRadius: "8px",
    color: "#6c757d",
  },
};

export default Dashboard;