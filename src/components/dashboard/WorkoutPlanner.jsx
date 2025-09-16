import React from "react";
import { useNavigate } from "react-router-dom";

const WorkoutPlanner = ({ workouts = [], onToggleCompletion }) => {
  const navigate = useNavigate();
  
  const handleCheckboxChange = (id, currentStatus) => {
    onToggleCompletion(id, !currentStatus);
  };

  const goToExplore = () => {
    navigate("/explore");
  };

  return (
    <div style={styles.workoutPlanner}>
      <div style={styles.header}>
        <h3 style={styles.title}>Your Workout Plan</h3>
        <button onClick={goToExplore} style={styles.exploreButton}>
          Find Workouts
        </button>
      </div>
      
      {workouts.length > 0 ? (
        <ul style={styles.workoutList}>
          {workouts.map((workout) => (
            <li key={workout.id} style={styles.workoutItem}>
              <div style={styles.checkboxContainer}>
                <input
                  type="checkbox"
                  id={`workout-${workout.id}`}
                  checked={workout.completed}
                  onChange={() => handleCheckboxChange(workout.id, workout.completed)}
                  style={styles.checkbox}
                />
                <label
                  htmlFor={`workout-${workout.id}`}
                  style={{
                    ...styles.workoutName,
                    ...(workout.completed ? styles.completedItem : {})
                  }}
                >
                  {workout.name}
                </label>
              </div>
              
              {workout.completed && (
                <span style={styles.completedTag}>Completed</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div style={styles.emptyState}>
          <p>You haven't added any workouts yet.</p>
          <p>Add workouts from the Home or Explore pages to see them here.</p>
        </div>
      )}
    </div>
  );
};

const styles = {
  workoutPlanner: {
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
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    padding: "0.5rem 1rem",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.9rem",
  },
  workoutList: {
    listStyleType: "none",
    padding: 0,
    margin: 0,
  },
  workoutItem: {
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
  workoutName: {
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

export default WorkoutPlanner;