# Todo List App

React + Vite Todo List using TailwindCSS, a custom Pub/Sub store, SortableJS, and MockAPI.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Configure MockAPI

1. Go to `https://mockapi.io/` and sign in.
2. Create a new project.
3. Create a resource named `todos`.
4. Add these fields:

```txt
title: string
completed: boolean
order: number
createdAt: date
```

5. Copy the resource endpoint. It should look like:

```txt
https://<your-mockapi-project>.mockapi.io/todos
```

6. Put that endpoint in `.env`:

```env
VITE_MOCKAPI_URL=https://<your-mockapi-project>.mockapi.io/todos
```

7. Restart the dev server after changing `.env`.

## Common error

If you see an error mentioning `your-project`, the app is still using the example URL. Replace it with the real MockAPI endpoint for your `todos` resource.

## Verification

```bash
npm run build
```

The current implementation has also been smoke-tested against MockAPI with `GET`, `POST`, `PATCH`, and `DELETE`.

## Project Structure

```txt
src/
  app/
    App.jsx
  config/
    env.js
  features/
    todos/
      components/
        TodoForm.jsx
        TodoItem.jsx
        TodoList.jsx
        TodoStats.jsx
      constants/
        todoEvents.js
      hooks/
        useTodoStore.js
      services/
        todoApi.js
      store/
        pubsub.js
        todoStore.js
      utils/
        reorder.js
  styles/
    index.css
  main.jsx
```

The app uses a feature-based structure so Todo-specific UI, store, API calls, events, hooks, and utilities stay together. Shared runtime configuration lives in `src/config`.
