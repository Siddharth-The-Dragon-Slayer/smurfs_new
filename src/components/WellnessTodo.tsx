import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle, Plus, RefreshCw } from "lucide-react";

interface WellnessTodo {
  id: string;
  text: string;
  completed: boolean;
}

interface CachedTasks {
  tasks: WellnessTodo[];
  timestamp: number;
}

const WEBHOOK_URL = 'https://randiafnan.app.n8n.cloud/webhook/9174fb67-7566-46de-8de9-2247eb29700f';
const CACHE_KEY = 'wellness_tasks_cache';
const CACHE_DURATION = 6 * 60 * 60 * 1000; // 6 hours in milliseconds

const WellnessTodo = () => {
  const [todos, setTodos] = useState<WellnessTodo[]>([]);
  const [newTodoText, setNewTodoText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastFetched, setLastFetched] = useState<Date | null>(null);

  // Load cached tasks or fetch new ones
  const loadTasks = async () => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      const now = Date.now();

      if (cached) {
        const cachedData: CachedTasks = JSON.parse(cached);
        const isExpired = now - cachedData.timestamp > CACHE_DURATION;

        if (!isExpired) {
          setTodos(cachedData.tasks);
          setLastFetched(new Date(cachedData.timestamp));
          return;
        }
      }

      // Cache expired or doesn't exist, fetch new tasks
      await fetchTasks();
    } catch (error) {
      console.error('Error loading tasks:', error);
      // Fallback to default tasks if everything fails
      setDefaultTasks();
    }
  };

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(WEBHOOK_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get response text first to handle potential JSON parsing issues
      const responseText = await response.text();
      console.log(responseText);
      

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (jsonError) {
        console.error('JSON parsing error:', jsonError);
        console.error('Response text:', responseText);
        throw new Error('Invalid JSON response from webhook');
      }

      // Validate that the response has the expected structure
      if (!data || typeof data.output !== 'string') {
        console.error('Unexpected response structure:', data);
        throw new Error('Response missing expected output field');
      }

      const tasksText = data.output;

      // Parse the tasks from the response
      const taskLines = tasksText
        .split('\n')
        .map((line: string) => line.trim())
        .filter((line: string) => line.length > 0);

      if (taskLines.length === 0) {
        throw new Error('No tasks found in response');
      }

      const parsedTasks: WellnessTodo[] = taskLines.map((task: string, index: number) => ({
        id: `webhook-${Date.now()}-${index}`,
        text: task,
        completed: false
      }));

      // Cache the tasks
      const cacheData: CachedTasks = {
        tasks: parsedTasks,
        timestamp: Date.now()
      };
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));

      setTodos(parsedTasks);
      setLastFetched(new Date());
    } catch (error) {
      console.error('Error fetching tasks:', error);
      // Fallback to default tasks if fetch fails
      setDefaultTasks();
    } finally {
      setIsLoading(false);
    }
  };

  const setDefaultTasks = () => {
    const defaultTasks: WellnessTodo[] = [
      {
        id: '1',
        text: 'Complete daily mood journal',
        completed: false
      },
      {
        id: '2',
        text: 'Practice mindfulness meditation',
        completed: false
      },
      {
        id: '3',
        text: 'Join community discussion',
        completed: false
      }
    ];
    setTodos(defaultTasks);
  };

  useEffect(() => {
    loadTasks();
  }, []);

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

  const refreshTasks = () => {
    fetchTasks();
  };

  const formatLastFetched = () => {
    if (!lastFetched) return '';
    const now = new Date();
    const diffMs = now.getTime() - lastFetched.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffHours > 0) {
      return `Updated ${diffHours}h ${diffMinutes}m ago`;
    } else {
      return `Updated ${diffMinutes}m ago`;
    }
  };

  return (
    <Card className="border-0 shadow-sm bg-gray-50">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-gray-900">
            Wellness Todo
          </CardTitle>
          <div className="flex items-center space-x-2">
            {lastFetched && (
              <span className="text-xs text-gray-500">
                {formatLastFetched()}
              </span>
            )}
            <Button
              onClick={refreshTasks}
              disabled={isLoading}
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-gray-800"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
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
          {isLoading && todos.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin text-gray-400 mr-2" />
              <span className="text-gray-500">Loading wellness tasks...</span>
            </div>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <button
                  onClick={() => toggleTodo(todo.id)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${todo.completed
                    ? 'bg-green-500 border-green-500 text-white'
                    : 'border-gray-300 hover:border-green-400'
                    }`}
                >
                  {todo.completed && (
                    <CheckCircle className="w-4 h-4" />
                  )}
                </button>
                <span
                  className={`flex-1 text-sm ${todo.completed
                    ? 'text-gray-500 line-through'
                    : 'text-gray-900'
                    }`}
                >
                  {todo.text}
                </span>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default WellnessTodo;