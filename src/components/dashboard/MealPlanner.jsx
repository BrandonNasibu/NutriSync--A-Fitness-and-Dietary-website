import React from "react";
import { useNavigate } from "react-router-dom";

const MealPlanner = ({ meals = [], onToggleCompletion }) => {
  const navigate = useNavigate();
  
  const handleCheckboxChange = (id, currentStatus) => {
    onToggleCompletion(id, !currentStatus);
  };

  const goToExplore = () => {
    navigate("/explore");
  };

  return (
    <div style={styles.mealPlanner}>
      <div style={styles.header}>
        <h3 style={styles.title}>Your Meal Plan</h3>
        <button onClick={goToExplore} style={styles.exploreButton}>
          Find Meals
        </button>
      </div>
      
      {meals.length > 0 ? (
        <ul style={styles.mealList}>
          {meals.map((meal) => (
            <li key={meal.id} style={styles.mealItem}>
              <div style={styles.checkboxContainer}>
                <input
                  type="checkbox"
                  id={`meal-${meal.id}`}
                  checked={meal.completed}
                  onChange={() => handleCheckboxChange(meal.id, meal.completed)}
                  style={styles.checkbox}
                />
                <label
                  htmlFor={`meal-${meal.id}`}
                  style={{
                    ...styles.mealName,
                    ...(meal.completed ? styles.completedItem : {})
                  }}
                >
                  {meal.name}
                </label>
              </div>
              
              {meal.completed && (
                <span style={styles.completedTag}>Logged</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div style={styles.emptyState}>
          <p>You haven't added any meals yet.</p>
          <p>Add meals from the Home or Explore pages to see them here.</p>
        </div>
      )}
    </div>
  );
};

const styles = {
  mealPlanner: {
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "1.5rem",
    backgroundColor: "white",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1rem",
  },
  title: {
    margin: 0,
    fontSize: "1.5rem",
    color: "#343a40",
  },
  exploreButton: {
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    padding: "0.5rem 1rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
  },
  mealList: {
    listStyleType: "none",
    padding: 0,
    margin: 0,
  },
  mealItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1rem",
    borderBottom: "1px solid #eee",
    transition: "background-color 0.2s",
  },
  checkboxContainer: {
    display: "flex",
    alignItems: "center",
  },
  checkbox: {
    marginRight: "0.75rem",
    width: "18px",
    height: "18px",
    cursor: "pointer",
  },
  mealName: {
    fontSize: "1.1rem",
    color: "#343a40",
  },
  completedItem: {
    textDecoration: "line-through",
    color: "#6c757d",
  },
  completedTag: {
    backgroundColor: "#28a745",
    color: "white",
    padding: "0.25rem 0.5rem",
    borderRadius: "4px",
    fontSize: "0.8rem",
  },
  emptyState: {
    textAlign: "center",
    padding: "2rem 1rem",
    color: "#6c757d",
  },
};

export default MealPlanner;