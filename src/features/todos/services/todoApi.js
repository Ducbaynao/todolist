import { TODO_API_URL, validateTodoApiUrl } from "../../../config/env";

async function request(url, options = {}) {
  validateTodoApiUrl();

  let response;

  try {
    response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });
  } catch {
    throw new Error("Unable to reach MockAPI. Check your connection and try again.");
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function getTodos() {
  return request(TODO_API_URL);
}

export function createTodo(todo) {
  return request(TODO_API_URL, {
    method: "POST",
    body: JSON.stringify(todo),
  });
}

export function updateTodo(id, data) {
  return request(`${TODO_API_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteTodo(id) {
  return request(`${TODO_API_URL}/${id}`, {
    method: "DELETE",
  });
}
