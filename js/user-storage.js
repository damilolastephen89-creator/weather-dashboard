export function getCurrentUser() {
  try {
    return JSON.parse(
      localStorage.getItem("weatherUser")
    );
  } catch {
    return null;
  }
}

export function getUserKey(name) {
  const user = getCurrentUser();

  if (user?.homeAccountId) {
    return `${name}_${user.homeAccountId}`;
  }

  return name;
}

export function getUserData(name, fallback = []) {
  try {
    const key = getUserKey(name);
    const value = localStorage.getItem(key);

    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function saveUserData(name, value) {
  localStorage.setItem(
    getUserKey(name),
    JSON.stringify(value)
  );
}
