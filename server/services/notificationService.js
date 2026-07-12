export function buildNotification(title, message, channel = "push") {
  return {
    title,
    message,
    channel,
    read: false,
    created_at: new Date().toISOString()
  };
}

export async function sendNotification(notification) {
  return {
    ...notification,
    delivery_status: "queued"
  };
}
