import {
  PublicClientApplication
} from "@azure/msal-browser";

console.log("AUTH LOADED");

const msalConfig = {
  auth: {
    clientId:
      "906a9078-7791-4d2d-aad5-d3521a67022e",
    redirectUri:
      window.location.origin
  }
};

const msalInstance =
  new PublicClientApplication(
    msalConfig
  );

const msalReady =
  msalInstance.initialize();

export async function login() {

  console.log(
    "LOGIN FUNCTION RUNNING"
  );

  try {

    await msalReady;

    const response =
      await msalInstance.loginPopup({
        scopes: ["User.Read"]
      });

    localStorage.setItem(
      "weatherUser",
      JSON.stringify(
        response.account
      )
    );

    renderUser();

  } catch (error) {

    console.error(
      "Login Error:",
      error
    );
  }
}

export async function logout() {

  await msalReady;

  await msalInstance.logoutPopup();

  localStorage.removeItem(
    "weatherUser"
  );

  renderUser();
}

export function renderUser() {

  const user =
    JSON.parse(
      localStorage.getItem(
        "weatherUser"
      )
    );

  const userInfo =
    document.getElementById(
      "userInfo"
    );

  const loginBtn =
    document.getElementById(
      "loginBtn"
    );

  if (!userInfo) {
    return;
  }

  if (user) {

    userInfo.textContent =
      `👤 ${user.name}`;

    if (loginBtn) {
      loginBtn.textContent =
        "Sign Out";
    }

  } else {

    userInfo.textContent =
      "";

    if (loginBtn) {
      loginBtn.textContent =
        "🔐 Sign in with Microsoft";
    }
  }
}

