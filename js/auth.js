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

function getSavedUser() {
  try {
    return JSON.parse(
      localStorage.getItem("weatherUser") || "null"
    );
  } catch {
    return null;
  }
}

function refreshPersonalization() {
  renderFavorites();
  renderRecentSearches();
  refreshUserUnits();
  renderUserDashboard();
}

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
    msalInstance.setActiveAccount(response.account);

    renderUser();
    refreshPersonalization();

    console.log("Microsoft Login Successful");

  } catch (error) {
    console.error("Microsoft Login Error:", error);
  }
}

export async function logout() {
  try {
    await msalReady;

    const saved = getSavedUser();

    const account = msalInstance.getAllAccounts().find(
      item => item.homeAccountId === saved?.homeAccountId
    );

    if (account) {
      await msalInstance.logoutPopup({
        account,
        postLogoutRedirectUri: window.location.origin
      });
    }

    localStorage.removeItem("weatherUser");

    renderUser();
    refreshPersonalization();

    console.log("Microsoft Logout Successful");

  } catch (error) {
    console.error("Microsoft Logout Error:", error);
  }
}

export function renderUser() {
  const user = getSavedUser();

  const userInfo = document.getElementById("userInfo");
  const loginBtn = document.getElementById("loginBtn");

  if (userInfo) {
    userInfo.textContent = user
      ? `👤 ${user.name || user.username || "User"}`
      : "";
  }

  if (loginBtn) {
    loginBtn.textContent = user
      ? "Sign Out"
      : "🔐 Sign in with Microsoft";
  }
}

export async function getGraphToken() {
  await msalReady;

  const saved = getSavedUser();

  const account = msalInstance.getAllAccounts().find(
    item => item.homeAccountId === saved?.homeAccountId
  );

  if (!account) {
    throw new Error("Please sign in with Microsoft first.");
  }

  try {
    const result = await msalInstance.acquireTokenSilent({
      scopes: ["Files.ReadWrite.AppFolder"],
      account
    });

    return result.accessToken;

  } catch (error) {
    if (error instanceof InteractionRequiredAuthError) {
      throw new Error(
        "OneDrive permission required. Please sign out and sign in again to grant access."
      );
    }

    console.error("Graph Token Error:", error);
    throw error;
  }
}

export async function restoreMicrosoftSession() {
  try {
    await msalReady;

    const saved = getSavedUser();

    if (!saved?.homeAccountId) {
      renderUser();
      return false;
    }

    const account = msalInstance.getAccount({
      homeAccountId: saved.homeAccountId
    });

    if (!account) {
      localStorage.removeItem("weatherUser");

      renderUser();
      refreshPersonalization();

      return false;
    }

    msalInstance.setActiveAccount(account);

    renderUser();
    refreshPersonalization();

    return true;

  } catch (error) {
    console.error("Session restoration error:", error);
    return false;
  }
}
