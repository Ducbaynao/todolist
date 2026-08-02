export function sortTodos(todos) {
  return [...todos].sort((a, b) => {
    const orderDiff = Number(a.order ?? 0) - Number(b.order ?? 0);
    if (orderDiff !== 0) {
      return orderDiff;
    }

    return Number(a.id ?? 0) - Number(b.id ?? 0);
  });
}

export function normalizeOrder(todos) {
  return todos.map((todo, index) => ({
    ...todo,
    order: index + 1,
  }));
}

export function reorderList(list, oldIndex, newIndex) {
  if (oldIndex === newIndex || oldIndex < 0 || newIndex < 0) {
    return normalizeOrder(list);
  }

  const nextList = [...list];
  const [movedItem] = nextList.splice(oldIndex, 1);

  if (!movedItem) {
    return normalizeOrder(list);
  }

  nextList.splice(newIndex, 0, movedItem);
  return normalizeOrder(nextList);
}

function getSparseOrder(previousTodo, nextTodo, fallbackIndex) {
  if (!previousTodo && !nextTodo) {
    return fallbackIndex + 1;
  }

  if (!previousTodo) {
    return Number(nextTodo.order ?? fallbackIndex + 2) - 1;
  }

  if (!nextTodo) {
    return Number(previousTodo.order ?? fallbackIndex) + 1;
  }

  const previousOrder = Number(previousTodo.order ?? fallbackIndex);
  const nextOrder = Number(nextTodo.order ?? fallbackIndex + 2);

  if (previousOrder < nextOrder) {
    return (previousOrder + nextOrder) / 2;
  }

  return previousOrder + 0.0001;
}

export function reorderListWithMovedOrder(list, oldIndex, newIndex) {
  if (oldIndex === newIndex || oldIndex < 0 || newIndex < 0) {
    return {
      movedTodo: null,
      todos: [...list],
    };
  }

  const nextList = [...list];
  const [movedItem] = nextList.splice(oldIndex, 1);

  if (!movedItem) {
    return {
      movedTodo: null,
      todos: [...list],
    };
  }

  nextList.splice(newIndex, 0, movedItem);

  const movedTodo = {
    ...movedItem,
    order: getSparseOrder(nextList[newIndex - 1], nextList[newIndex + 1], newIndex),
  };

  const todos = nextList.map((todo) => (todo.id === movedTodo.id ? movedTodo : todo));

  return {
    movedTodo,
    todos,
  };
}
