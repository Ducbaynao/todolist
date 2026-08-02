export const TODO_API_URL = import.meta.env.VITE_MOCKAPI_URL?.trim();

export const MOCKAPI_SETUP_MESSAGE =
  "MockAPI is not configured yet. Create a todos resource on mockapi.io, copy its endpoint, and put it in VITE_MOCKAPI_URL inside .env.";

export function validateTodoApiUrl() {
  if (!TODO_API_URL) {
    throw new Error(MOCKAPI_SETUP_MESSAGE);
  }

  const isPlaceholder =
    TODO_API_URL.includes("your-project") ||
    TODO_API_URL.includes("<your-mockapi-project>") ||
    TODO_API_URL.includes(":endpoint");

  if (isPlaceholder) {
    throw new Error(MOCKAPI_SETUP_MESSAGE);
  }
}
