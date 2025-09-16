import React, { useState, useEffect } from "react";

const fitnessGoals = [
  {
    name: "Improve Cardio",
    seasons: {
      "Rainy Season": [
        "Treadmill Runs - 30 mins",
        "Jump Rope - 15 mins",
        "Indoor HIIT - 25 mins",
        "Stair Climbing - 20 mins",
        "Cycling (Indoor) - 40 mins"
      ],
      "Dry Season": [
        "Outdoor Running - 5KM",
        "Hill Sprints - 30 mins",
        "Jump Rope - 20 mins",
        "Swimming - 40 mins",
        "Outdoor Cycling - 1 hour"
      ],
      "Transition Season": [
        "Brisk Walking - 1 Hour",
        "Jogging - 30 mins",
        "Rowing Machine - 25 mins",
        "Boxing Drills - 20 mins",
        "Circuit Training - 40 mins"
      ]
    }
  },
  {
    name: "Power-lifting",
    seasons: {
      "Rainy Season": [
        "Deadlifts - 5 sets",
        "Bench Press - 5 sets",
        "Squats - 5 sets",
        "Pull-ups - 4 sets",
        "Overhead Press - 4 sets"
      ],
      "Dry Season": [
        "Tire Flips - 5 sets",
        "Farmers Carry - 30m",
        "Deadlifts - 6 sets",
        "Clean and Jerk - 5 sets",
        "Sled Push - 4 sets"
      ],
      "Transition Season": [
        "Snatch - 5 sets",
        "Deadlifts - 4 sets",
        "Back Squats - 5 sets",
        "Dips - 4 sets",
        "Pull-ups - 4 sets"
      ]
    }
  }
];

const dietPlans = [
  {
    name: "Omnivore",
    seasons: {
      "Rainy Season": [
        "Nyama Choma with Ugali & Sukuma Wiki",
        "Tilapia with Brown Rice & Kachumbari",
        "Beef Stew with Sweet Potatoes",
        "Chicken & Lentil Soup",
        "Eggplant Stew with Chapati"
      ],
      "Dry Season": [
        "Grilled Goat Meat with Kachumbari",
        "Grilled Chicken with Spinach & Rice",
        "Liver with Mashed Potatoes",
        "Boiled Eggs & Avocado Toast",
        "Fish with Vegetables & Brown Rice"
      ],
      "Transition Season": [
        "Roast Beef with Vegetable Salad",
        "Vegetable Stir-fry with Chicken",
        "Lentil Soup with Chapati",
        "Samosas with Fruit Salad",
        "Sweet Potato & Egg Breakfast"
      ]
    }
  },
  {
    name: "Vegetarian",
    seasons: {
      "Rainy Season": [
        "Githeri with Avocado",
        "Ndengu Stew with Chapati",
        "Pumpkin & Coconut Soup",
        "Rice with Beans & Kachumbari",
        "Sautéed Spinach with Ugali"
      ],
      "Dry Season": [
        "Vegetable Stir-Fry with Tofu",
        "Grilled Mushrooms with Rice",
        "Pumpkin & Sweet Potato Mash",
        "Lentil & Tomato Stew",
        "Chickpea Curry with Rice"
      ],
      "Transition Season": [
        "Butternut Squash Soup",
        "Vegetable Curry with Rice",
        "Eggplant Stir-Fry with Chapati",
        "Fried Cabbage with Ugali",
        "Kachumbari Salad with Beans"
      ]
    }
  }
];

const Explore = () => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const loggedUser = localStorage.getItem("user");
    if (loggedUser) {
      setUser(JSON.parse(loggedUser));
    }
  }, []);

  const addToDashboard = async (name, type) => {
    if (!user || !user.id) {
      setToast({
        message: "Please log in to add items to your dashboard.",
        type: "error"
      });
      setTimeout(() => setToast(null), 3000);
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
      setToast({
        message: result.duplicate 
          ? "Already in your dashboard" 
          : "Added to your dashboard!",
        type: result.duplicate ? "info" : "success"
      });
      
      // Hide toast after 3 seconds
      setTimeout(() => {
        setToast(null);
      }, 3000);
      
    } catch (error) {
      console.error("Error adding to dashboard:", error);
      setToast({
        message: "Failed to add to dashboard. Please try again.",
        type: "error"
      });
      
      setTimeout(() => {
        setToast(null);
      }, 3000);
    }
  };

  return (
    <div style={styles.container}>
      <h1>Explore Fitness & Nutrition</h1>

      {/* Fitness Goals */}
      <h2>Fitness Routines</h2>
      {fitnessGoals.map((goal, index) => (
        <div key={index} style={styles.section}>
          <h3>{goal.name}</h3>
          {Object.entries(goal.seasons).map(([season, routines]) => (
            <div key={season} style={styles.seasonSection}>
              <h4>{season}</h4>
              <div style={styles.routinesGrid}>
                {routines.map((routine, idx) => (
                  <div key={idx} style={styles.card}>
                    <p>{routine}</p>
                    {user && (
                      <button 
                        onClick={() => addToDashboard(routine, 'workout')}
                        style={styles.addButton}
                      >
                        Add to Dashboard
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}

      {/* Diet Plans */}
      <h2>Diet Plans</h2>
      {dietPlans.map((diet, index) => (
        <div key={index} style={styles.section}>
          <h3>{diet.name}</h3>
          {Object.entries(diet.seasons).map(([season, meals]) => (
            <div key={season} style={styles.seasonSection}>
              <h4>{season}</h4>
              <div style={styles.routinesGrid}>
                {meals.map((meal, idx) => (
                  <div key={idx} style={styles.card}>
                    <p>{meal}</p>
                    {user && (
                      <button 
                        onClick={() => addToDashboard(meal, 'meal')}
                        style={styles.addButton}
                      >
                        Add to Dashboard
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}

      {/* Toast for add to dashboard feedback */}
      {toast && (
        <div 
          style={{
            ...styles.toast,
            ...(toast.type === 'success' ? styles.toastSuccess : 
               toast.type === 'error' ? styles.toastError : 
               styles.toastInfo)
          }}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "1200px",
    margin: "auto",
    textAlign: "center",
    padding: "2rem",
    position: "relative", // For toast positioning
  },
  section: {
    marginBottom: "3rem"
  },
  seasonSection: {
    marginBottom: "2rem"
  },
  routinesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
    gap: "1rem",
    margin: "1rem 0"
  },
  card: {
    border: "1px solid #ddd",
    padding: "1rem",
    borderRadius: "8px",
    backgroundColor: "#f9f9f9",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    height: "100%",
    transition: "transform 0.2s",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
    "&:hover": {
      transform: "translateY(-5px)",
      boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
    },
  },
  addButton: {
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
    padding: "0.5rem 1rem",
    marginTop: "1rem",
    cursor: "pointer",
    fontSize: "0.9rem",
    transition: "background-color 0.2s",
    "&:hover": {
      backgroundColor: "#218838",
    },
  },
  popup: {
    position: "fixed",
    top: "20%",
    left: "50%",
    transform: "translate(-50%, 0)",
    backgroundColor: "white",
    padding: "2rem",
    boxShadow: "0px 0px 10px rgba(0,0,0,0.2)",
    zIndex: 1000,
    maxWidth: "80%",
    maxHeight: "80vh",
    overflow: "auto",
    borderRadius: "8px",
  },
  button: {
    marginTop: "1rem",
    padding: "0.5rem 1rem",
    cursor: "pointer",
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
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

export default Explore;