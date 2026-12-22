import {
  PublicClientApplication,
  InteractionRequiredAuthError
} from "@azure/msal-browser";

import { renderUserDashboard } from "./user-dashboard.js";
import { renderFavorites } from "./favorites.js";
import { renderRecentSearches } from "./recent-searches.js";
import { refreshUserUnits } from "./units.js";

const msalConfig = {
  auth: {
    clientId: "906a9078-7791-4d2d-aad5-d3521a67022e",
    authority: "https://login.microsoftonline.com/common",
    redirectUri: window.location.origin
  },
  cache: {
    cacheLocation: "localStorage",
    storeAuthStateInCookie: false
  }
};

const msalInstance = new PublicClientApplication(msalConfig);

const msalReady = msalInstance.initialize();

console.log(
  "MSAL accounts found:",
  msalInstance.getAllAccounts().length
);

// Refresh personalized features
function refreshPersonalization() {
  renderFavorites();
  renderRecentSearches();
  refreshUserUnits();
  renderUserDashboard();
}

// Microsoft Login
export async function login() {
  try {
    await msalReady;

    const response = await msalInstance.loginPopup({
  scopes: [
    "User.Read",
    "Files.ReadWrite.AppFolder"
  ]
});
    
    if (!response.account) {
      throw new Error("Microsoft account not found.");
    }

    localStorage.setItem(
      "weatherUser",
      JSON.stringify(response.account)
    );

    renderUser();
    refreshPersonalization();

    console.log("Microsoft Login Successful");

  } catch (error) {
    console.error("Microsoft Login Error:", error);
  }
}

// Microsoft Logout
export async function logout() {
  try {
    await msalReady;

    const storedUser = JSON.parse(
      localStorage.getItem("weatherUser") || "null"
    );

    const account = storedUser?.homeAccountId
      ? msalInstance.getAccount({
          homeAccountId: storedUser.homeAccountId
        })
      : null;

    await msalInstance.logoutPopup({
      account: account || undefined,
      postLogoutRedirectUri: window.location.origin
    });

    localStorage.removeItem("weatherUser");

    renderUser();
    refreshPersonalization();

    console.log("Microsoft Logout Successful");

  } catch (error) {
    console.error("Microsoft Logout Error:", error);
  }
}

// Display Logged-in User
export function renderUser() {
  let user = null;

  try {
    user = JSON.parse(
      localStorage.getItem("weatherUser")
    );
  } catch {
    user = null;
  }

  const userInfo = document.getElementById("userInfo");
  const loginBtn = document.getElementById("loginBtn");

  if (user) {
    if (userInfo) {
      userInfo.textContent =
        `👤 ${user.name || user.username || "User"}`;
    }

    if (loginBtn) {
      loginBtn.textContent = "Sign Out";
    }

  } else {
    if (userInfo) {
      userInfo.textContent = "";
    }

    if (loginBtn) {
      loginBtn.textContent = "🔐 Sign in with Microsoft";
    }
  }
}

export async function getGraphToken() {
  // Wait until MSAL is initialized
  await msalReady;

  const saved = JSON.parse(
    localStorage.getItem("weatherUser") || "null"
  );

  const accounts = msalInstance.getAllAccounts();

  const account = accounts.find(
    item => item.homeAccountId === saved?.homeAccountId
  );

  if (!account) {
    throw new Error("Please sign in with Microsoft first.");
  }

  const request = {
    scopes: ["Files.ReadWrite.AppFolder"],
    account
  };

  const result = await msalInstance.acquireTokenSilent(request);

  return result.accessToken;
}

  try {
    const result =
      await msalInstance.acquireTokenSilent({
        scopes: ["Files.ReadWrite.AppFolder"],
        account
      });

    return result.accessToken;

  } catch (error) {
    console.error(
      "Graph token acquisition failed:",
      error
    );

    if (
      error instanceof InteractionRequiredAuthError
    ) {
      throw new Error(
        "OneDrive permission is required. Sign out and sign in again to grant access."
      );
    }

    throw error;
  }
}
