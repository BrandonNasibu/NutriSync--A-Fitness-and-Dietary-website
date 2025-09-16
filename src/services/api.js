// src/services/api.js

// This file would typically hold functions that call your back-end
// For example:

export const loginUser = async (username, password) => {
    try {
      // Replace with real API call
      const response = await fakeApiRequest(username, password);
      return response;
    } catch (error) {
      console.error("Error logging in:", error);
      throw error;
    }
  };
  
  // Mock function for demonstration
  const fakeApiRequest = (username, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (username === "admin" && password === "password") {
          resolve({ success: true, token: "abcd1234" });
        } else {
          reject(new Error("Invalid credentials"));
        }
      }, 1000);
    });
  };
  