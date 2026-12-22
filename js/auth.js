import {
  PublicClientApplication,
  InteractionRequiredAuthError
} from "@azure/msal-browser";

import { renderUserDashboard } from "./user-dashboard.js";
import { renderFavorites } from "./favorites.js";
import { renderRecentSearches } from "./recent-searches.js";
import { refreshUserUnits } from "./units.js";

// Microsoft configuration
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

// Initialize MSAL once
const msalInstance = new PublicClientApplication(msalConfig);

const msalReady = msalInstance.initialize();

// Refresh personalized dashboard
function refreshPersonalization() {
  renderFavorites();
  renderRecentSearches();
  refreshUserUnits();
  renderUserDashboard();
}

// Save account profile without storing tokens
function saveAccount(account) {
  localStorage.setItem(
    "weatherUser",
    JSON.stringify({
      homeAccountId: account.homeAccountId,
      name: account.name,
      username: account.username
    })
  );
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

    saveAccount(response.account);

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

    const saved
