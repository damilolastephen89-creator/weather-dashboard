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

  }, 8000);
}
