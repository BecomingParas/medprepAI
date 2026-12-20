/**
 * Example: Using Generated React Query Hooks for Todos
 * 
 * This demonstrates how to use the auto-generated hooks from
 * @sass-project/contracts/generated/react-query-hooks
 * 
 * After running `yarn codegen` in libs/contracts, you'll have:
 * - useTodosQuery
 * - useCreateTodoMutation
 * - useUpdateTodoMutation
 * - useDeleteTodoMutation
 */

'use client';

import { useState } from 'react';
// import { useTodosQuery, useCreateTodoMutation, useUpdateTodoMutation, useDeleteTodoMutation } from '@sass-project/contracts/generated/react-query-hooks';

type TodoListItem = {
  id: string;
  title: string;
  completed: boolean;
};

/**
 * Example Todo List Component
 * 
 * Shows:
 * - Fetching data with useQuery
 * - Creating with useMutation
 * - Optimistic updates
 * - Error handling
 * - Loading states
 */
export function TodoListExample() {
  const [newTodoTitle, setNewTodoTitle] = useState('');

  // AFTER CODEGEN: Uncomment these hooks
  /*
  const todosQuery = useTodosQuery();
  
  const createTodoMutation = useCreateTodoMutation({
    onSuccess: () => {
      // Refetch todos after creating
      todosQuery.refetch();
      setNewTodoTitle('');
    },
  });
  
  const updateTodoMutation = useUpdateTodoMutation({
    onSuccess: () => {
      todosQuery.refetch();
    },
  });
  
  const deleteTodoMutation = useDeleteTodoMutation({
    onSuccess: () => {
      todosQuery.refetch();
    },
  });
  */

  // BEFORE CODEGEN: Mock data for demonstration
  const todosQuery = {
    data: { todos: [] as TodoListItem[] },
    isLoading: false,
    error: null,
  };

  const handleCreateTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoTitle.trim()) return;

    // AFTER CODEGEN: Uncomment
    // await createTodoMutation.mutateAsync({ title: newTodoTitle });
    
    alert('Run yarn codegen first, then uncomment the hooks!');
  };

  const handleToggleTodo = async (id: string, completed: boolean) => {
    // AFTER CODEGEN: Uncomment
    // await updateTodoMutation.mutateAsync({ id, completed: !completed });
  };

  const handleDeleteTodo = async (id: string) => {
    // AFTER CODEGEN: Uncomment
    // await deleteTodoMutation.mutateAsync({ id });
  };

  if (todosQuery.isLoading) {
    return <div>Loading todos...</div>;
  }

  if (todosQuery.error) {
    return <div>Error: {String(todosQuery.error)}</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Todo List</h1>

      {/* Create Form */}
      <form onSubmit={handleCreateTodo} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={newTodoTitle}
            onChange={(e) => setNewTodoTitle(e.target.value)}
            placeholder="Add a new todo..."
            className="flex-1 px-4 py-2 border rounded"
          />
          <button
            type="submit"
            disabled={!newTodoTitle.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
          >
            Add
          </button>
        </div>
      </form>

      {/* Todo List */}
      <div className="space-y-2">
        {todosQuery.data?.todos.length === 0 ? (
          <p className="text-gray-500">No todos yet. Add one above!</p>
        ) : (
          todosQuery.data?.todos.map((todo) => (
            <div
              key={todo.id}
              className="flex items-center gap-3 p-3 border rounded"
            >
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => handleToggleTodo(todo.id, todo.completed)}
                className="w-5 h-5"
              />
              <span className={todo.completed ? 'line-through text-gray-500' : ''}>
                {todo.title}
              </span>
              <button
                onClick={() => handleDeleteTodo(todo.id)}
                className="ml-auto text-red-600 hover:text-red-800"
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
