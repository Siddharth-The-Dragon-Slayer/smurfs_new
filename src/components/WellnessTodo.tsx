import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle, Plus } from "lucide-react";

interface WellnessTodo {
  id: string;
  text: string;
  completed: boolean;
}

const WellnessTodo = () => {
  const [todos, setTodos] = useState<WellnessTodo[]>([
    {
      id: '1',
      text: 'Complete daily mood journal',
      completed: true
    },
    {
      id: '2',
      text: 'Practice mindfulness meditation',
      completed: true
    },
    {
      id: '3',
      text: 'Join community discussion',
      completed: false
    },
    {
      id: '4',
      text: 'Schedule therapy session',
      completed: false
    }
  ]);
  const [newTodoText, setNewTodoText] = useState('');

  const addTodo = () => {
    if (newTodoText.trim()) {
      const newTodo: WellnessTodo = {
        id: Date.now().toString(),
        text: newTodoText.trim(),
        completed: false
      };
      setTodos([...todos, newTodo]);
      setNewTodoText('');
    }
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  return (
    <Card className="border-0 shadow-sm bg-gray-50">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-gray-900">
          Wellness Todo
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add new task input */}
        <div className="flex space-x-2">
          <Input
            placeholder="Add a new wellness task"
            value={newTodoText}
            onChange={(e) => setNewTodoText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTodo()}
            className="flex-1 border-gray-300 rounded-lg"
          />
          <Button
            onClick={addTodo}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 rounded-lg"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add
          </Button>
        </div>

        {/* Todo list */}
        <div className="space-y-3 max-h-58 overflow-y-auto">
          {todos.map((todo) => (
            <div
              key={todo.id}
              className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <button
                onClick={() => toggleTodo(todo.id)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                  todo.completed
                    ? 'bg-green-500 border-green-500 text-white'
                    : 'border-gray-300 hover:border-green-400'
                }`}
              >
                {todo.completed && (
                  <CheckCircle className="w-4 h-4" />
                )}
              </button>
              <span
                className={`flex-1 text-sm ${
                  todo.completed
                    ? 'text-gray-500 line-through'
                    : 'text-gray-900'
                }`}
              >
                {todo.text}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default WellnessTodo;