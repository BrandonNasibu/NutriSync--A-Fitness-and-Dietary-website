import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [statistics, setStatistics] = useState({
    workoutsCompleted: 0,
    mealsLogged: 0
  });
  const [loading, setLoading] = useState(true);
  
  // This function refreshes user data from localStorage
  const refreshUserData = () => {
    const loggedUser = localStorage.getItem("user");
    if (loggedUser) {
      const parsedUser = JSON.parse(loggedUser);
      setUser(parsedUser);
      
      // Always fetch the most current statistics and user data from the server
      fetchUserData(parsedUser.id);
    } else {
      setLoading(false);
    }
  };
  
  // Load user data on component mount
  useEffect(() => {
    refreshUserData();
    
    // Set up an event listener to detect localStorage changes
    // This allows the profile to update when stats change in other components
    const handleStorageChange = () => {
      refreshUserData();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Clean up the event listener when component unmounts
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);
  
  const fetchUserData = async (userId) => {
    try {
      setLoading(true);
      console.log("Fetching user data for user ID:", userId);
      
      // Fetch user statistics from getUserSelections.php
      const statsResponse = await fetch("http://localhost/nutrisync.api/getUserSelections.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      
      if (!statsResponse.ok) {
        throw new Error(`Failed to fetch statistics: ${statsResponse.statusText}`);
      }
      
      const statsData = await statsResponse.json();
      console.log("Received user statistics:", statsData.statistics);
      
      // Fetch latest user profile data
      const profileResponse = await fetch("http://localhost/nutrisync.api/getUserProfile.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      
      // If profile fetch fails, we'll just use the localStorage data
      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        console.log("Received user profile:", profileData);
        
        if (profileData.success) {
          // Create a complete user object with both profile data and statistics
          const completeUser = {
            ...profileData.user,
            workouts_completed: statsData.statistics?.workoutsCompleted || 0,
            meals_logged: statsData.statistics?.mealsLogged || 0
          };
          
          // Update localStorage with this latest data
          localStorage.setItem("user", JSON.stringify(completeUser));
          
          // Update component state
          setUser(completeUser);
          setStatistics(statsData.statistics || {
            workoutsCompleted: 0,
            mealsLogged: 0
          });
        } else {
          console.error("Profile fetch returned error:", profileData.error);
          
          // If profile fetch fails but we have localStorage data, use the stats
          // with the existing localStorage user data
          const existingUser = { ...user };
          if (statsData.statistics) {
            existingUser.workouts_completed = statsData.statistics.workoutsCompleted;
            existingUser.meals_logged = statsData.statistics.mealsLogged;
          }
          
          setUser(existingUser);
          setStatistics(statsData.statistics || {
            workoutsCompleted: 0,
            mealsLogged: 0
          });
        }
      } else {
        // If profile API isn't available, just update statistics
        console.warn("Could not fetch user profile, using localStorage data with updated statistics");
        const existingUser = { ...user };
        if (statsData.statistics) {
          existingUser.workouts_completed = statsData.statistics.workoutsCompleted;
          existingUser.meals_logged = statsData.statistics.mealsLogged;
        }
        
        setUser(existingUser);
        setStatistics(statsData.statistics || {
          workoutsCompleted: 0,
          mealsLogged: 0
        });
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    refreshUserData();
  };
  
  if (loading) {
    return <div style={styles.container}><p>Loading profile...</p></div>;
  }

  if (!user) {
    return (
      <div style={styles.container}>
        <h1>Profile</h1>
        <p>Please log in to view your profile.</p>
        <button onClick={() => navigate("/login")} style={styles.button}>Log In</button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.profileHeader}>
        <div style={styles.profileInfo}>
          <h1>Your Profile</h1>
          <p style={styles.username}>{user.username}</p>
          <p style={styles.email}>{user.email}</p>
          <p style={styles.joinDate}><strong>Member since:</strong> {new Date(user.created_at).toLocaleDateString()}</p>
        </div>
        
        <div style={styles.profileActions}>
          <button onClick={handleRefresh} style={styles.refreshButton}>
            Refresh Data
          </button>
          <button onClick={() => navigate("/settings")} style={styles.settingsButton}>
            Edit Profile
          </button>
          <button onClick={() => navigate("/dashboard")} style={styles.dashboardButton}>
            Go to Dashboard
          </button>
        </div>
      </div>
      
      <div style={styles.sectionDivider}></div>
      
      <div style={styles.preferencesSection}>
        <h2>Your Preferences</h2>
        <div style={styles.preferencesGrid}>
          <div style={styles.preferenceItem}>
            <h3>Fitness Goals</h3>
            <p>{user.fitness_goals || "None set"}</p>
          </div>
          <div style={styles.preferenceItem}>
            <h3>Diet Type</h3>
            <p>{user.diet_type || "None set"}</p>
          </div>
        </div>
      </div>
      
      <div style={styles.sectionDivider}></div>
      
      <div style={styles.statisticsSection}>
        <h2>Your Progress</h2>
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>{statistics.workoutsCompleted}</div>
            <div style={styles.statLabel}>Workouts Completed</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statNumber}>{statistics.mealsLogged}</div>
            <div style={styles.statLabel}>Meals Logged</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "800px",
    margin: "2rem auto",
    padding: "0 1rem",
  },
  profileHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: "1rem",
  },
  profileInfo: {
    flex: "1 1 60%",
  },
  username: {
    fontSize: "1.5rem",
    fontWeight: "bold",
    margin: "0.5rem 0",
  },
  email: {
    color: "#6c757d",
    margin: "0.5rem 0",
  },
  joinDate: {
    color: "#6c757d",
    fontSize: "0.9rem",
  },
  profileActions: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  refreshButton: {
    padding: "0.5rem 1rem",
    backgroundColor: "#17a2b8",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  settingsButton: {
    padding: "0.5rem 1rem",
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  dashboardButton: {
    padding: "0.5rem 1rem",
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  sectionDivider: {
    height: "1px",
    backgroundColor: "#dee2e6",
    margin: "2rem 0",
  },
  preferencesSection: {
    marginBottom: "2rem",
  },
  preferencesGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: "1.5rem",
    marginTop: "1rem",
  },
  preferenceItem: {
    flex: "1 1 45%",
    backgroundColor: "#f8f9fa",
    padding: "1rem",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },
  statisticsSection: {
    marginBottom: "2rem",
  },
  statsGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: "1.5rem",
    marginTop: "1rem",
  },
  statCard: {
    flex: "1 1 45%",
    backgroundColor: "#f8f9fa",
    padding: "1.5rem",
    borderRadius: "8px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    textAlign: "center",
  },
  statNumber: {
    fontSize: "3rem",
    fontWeight: "bold",
    color: "#28a745",
  },
  statLabel: {
    marginTop: "0.5rem",
    color: "#6c757d",
  },
  button: {
    padding: "0.5rem",
    margin: "1rem 0",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    cursor: "pointer",
    borderRadius: "4px",
  },
};

export default Profile;