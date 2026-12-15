const API_URL = "https://shopease-hlee.onrender.com/api/products";

const AUTH_URL = "https://shopease-hlee.onrender.com/api/auth";

// Prevent multiple refresh requests at the same time
let refreshPromise = null;

// Refresh access token
async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${AUTH_URL}/refresh-token`, {
      method: "POST",
      credentials: "include",
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Session expired");
        }

        return data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

// Reusable API request function
async function apiFetch(url, options = {}) {
  let response = await fetch(url, {
    ...options,
    credentials: "include",
  });

  // If access token expired, refresh it
  if (response.status === 401) {
    try {
      await refreshAccessToken();

      // Retry original request with new access token
      response = await fetch(url, {
        ...options,
        credentials: "include",
      });
    } catch (error) {
      console.error("Session refresh failed:", error);

      window.location.href = "login.html";

      throw error;
    }
  }

  return response;
}

async function checkLoginStatus() {
  const navButtons = document.getElementById("navButtons");

  try {
    const response = await apiFetch(`${AUTH_URL}/profile`, {
      method: "GET",
    });

    if (!response.ok) {
      throw new Error("User not authenticated");
    }

    const data = await response.json();

    // Adjust this depending on your backend response structure
    const user = data.user || data;

    navButtons.innerHTML = `
            <span id="userName"></span>
            <button id="logoutBtn">Logout</button>
        `;

    document.getElementById("userName").textContent =
      user.name || user.email || "My Account";

    document.getElementById("logoutBtn").addEventListener("click", logoutUser);
  } catch (error) {
    navButtons.innerHTML = `
            <a href="login.html">Login</a>
            <a href="register.html">Sign Up</a>
        `;
  }
}

async function logoutUser() {
  try {
    await fetch(`${AUTH_URL}/logout`, {
      method: "POST",
      credentials: "include",
    });

    window.location.href = "login.html";
  } catch (error) {
    console.error("Logout error:", error);
  }
}
