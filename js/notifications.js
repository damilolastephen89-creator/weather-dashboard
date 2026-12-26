// Weather Dashboard v11.1 - Secure Notifications

const activeNotifications = new Map();

const NOTIFICATION_DURATION = 5000;
const DUPLICATE_DELAY = 10000;

function cleanText(value) {
  return String(value ?? "").trim().slice(0, 300);
}

function isDuplicate(title, message) {
  const key = `${title}:${message}`;
  const now = Date.now();

  const previous = activeNotifications.get(key);

  if (previous && now - previous < DUPLICATE_DELAY) {
    return true;
  }

  activeNotifications.set(key, now);

  // Remove expired entries
  for (const [item, time] of activeNotifications) {
    if (now - time >= DUPLICATE_DELAY) {
      activeNotifications.delete(item);
    }
  }

  return false;
}

// In-app notification
export function showNotification(title, message) {
  const container =
    document.getElementById("notificationContainer");

  if (!container) return;

  title = cleanText(title);
  message = cleanText(message);

  if (!title || !message) return;

  if (isDuplicate(title, message)) return;

  const notification = document.createElement("div");
  notification.className = "notification";
  notification.setAttribute("role", "status");

  const heading = document.createElement("strong");
  heading.textContent = title;

  const paragraph = document.createElement("p");
  paragraph.textContent = message;

  notification.append(heading, paragraph);
  container.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, NOTIFICATION_DURATION);
}

// Browser notification
export function sendBrowserNotification(title, message) {
  if (!("Notification" in window)) return;

  if (Notification.permission !== "granted") return;

  title = cleanText(title);
  message = cleanText(message);

  if (!title || !message) return;

  try {
    new Notification(title, {
      body: message
    });
  } catch (error) {
    console.error("Browser notification error:", error);
  }
}

// Request notification permission
export async function enableNotifications() {
  if (!("Notification" in window)) {
    alert("Notifications are not supported by this browser.");
    return;
  }

  try {
    const permission =
      await Notification.requestPermission();

    if (permission === "granted") {
      sendBrowserNotification(
        "Weather Dashboard",
        "Notifications enabled successfully."
      );
    } else if (permission === "denied") {
      alert(
        "Notifications are blocked. Enable them in your browser settings."
      );
    }

  } catch (error) {
    console.error("Notification permission error:", error);
  }
}
