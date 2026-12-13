import { notifications } from "@mantine/notifications";

export const notifySuccess = (message: string) =>
  notifications.show({ color: "green", title: "Success", message });

export const notifyError = (title: string, error: unknown) =>
  notifications.show({
    color: "red",
    title,
    message: error instanceof Error ? error.message : String(error),
  });

export const notifySessionExpired = () =>
  notifications.show({
    id: "session-expired", // a fixed id prevents duplicates
    color: "red",
    title: "Session expired",
    message: "Please log in again.",
  });

// api.ts puts the HTTP status in the error message.
export const isUnauthorized = (error: unknown) =>
  error instanceof Error && /\b401\b/.test(error.message);
