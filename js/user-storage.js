// Weather Dashboard v10.1 - User Storage

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("weatherUser"));
  } catch {
    return null;
  }
}

export function getUserKey(name) {
  const user = getCurrentUser();

  return user?.homeAccountId
    ? `${name}_${user.homeAccountId}`
    : name;
}

export function getUserData(name, fallback = []) {
  try {
    const value = localStorage.getItem(getUserKey(name));

    return value === null
      ? fallback
      : JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function saveUserData(name, value) {
  try {
    localStorage.setItem(
      getUserKey(name),
      JSON.stringify(value)
    );
  } catch (error) {
    console.error("Unable to save user data:", error);
  }
}
