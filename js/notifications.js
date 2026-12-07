export function showNotification(
  title,
  message
) {

  const container =
    document.getElementById(
      "notificationContainer"
    );

  if (!container) {
    return;
  }

  const notification =
    document.createElement(
      "div"
    );

  notification.className =
    "notification";

  notification.innerHTML = `
    <strong>${title}</strong>
    <p>${message}</p>
  `;

  container.appendChild(
    notification
  );

  setTimeout(() => {
    notification.remove();
  }, 5000);
}

export function sendBrowserNotification(
  title,
  message
) {

  if (
    Notification.permission ===
    "granted"
  ) {

    new Notification(
      title,
      {
        body: message
      }
    );
  }
}

export async function enableNotifications() {

  const permission =
    await Notification.requestPermission();

  if (
    permission === "granted"
  ) {

    new Notification(
      "Weather Dashboard",
      {
        body:
          "Notifications enabled successfully."
      }
    );
  }
}
