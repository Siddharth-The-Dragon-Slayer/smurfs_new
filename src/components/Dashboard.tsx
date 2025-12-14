import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import {
  MessageCircle,
  BookOpen,
  Users,
  TrendingUp,
  Calendar,
  Award,
  Clock,
  AlertTriangle,
  Phone,
  Plus,
  RefreshCw,
  CheckCircle,
  PieChart as PieChartIcon
} from "lucide-react";

interface DashboardProps {
  onTabChange: (tab: string) => void;
}

interface Journey {
  journey_name: string;
  current_stage: string;
  progress_percentage: number;
  unlocked_features: string[];
  completed_sessions: number;
  created_at: string;
}

interface RecentJournalEntry {
  mood_score: number;
  energy_level: number;
  stress_level: number;
  anxiety_level: number;
  date: string;
  notes: string | null;
}

interface RecentActivity {
  id: string;
  type: 'journal' | 'chat' | 'community' | 'assessment';
  title: string;
  description?: string;
  timestamp: string;
  color: string;
}

interface WellnessTodo {
  id: string;
  text: string;
  completed: boolean;
}

interface AnalyticsData {
  date: string;
  mood: number;
  energy: number;
  stress: number;
  anxiety: number;
  formattedDate: string;
}

const Dashboard = ({ onTabChange }: DashboardProps) => {
  const { user } = useAuth();
  const [journey, setJourney] = useState<Journey | null>(null);

  const [completedSessions, setCompletedSessions] = useState(0);
  const [analyticsTab, setAnalyticsTab] = useState<'workflows' | 'sessions' | 'views'>('workflows');
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [wellnessTodos, setWellnessTodos] = useState<WellnessTodo[]>([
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
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchUserData();
      fetchAnalyticsData();
    }
  }, [user, analyticsTab]);

  const fetchUserData = async () => {
    if (!user) return;

    // Fetch mental health journey
    const { data: journeyData } = await supabase
      .from('mental_health_journeys')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (journeyData) {
      setJourney(journeyData);
    }



    // Fetch completed sessions count
    const { data: sessionsData } = await supabase
      .from('chat_sessions')
      .select('*')
      .eq('user_id', user.id)
      .eq('completed', true);

    if (sessionsData) {
      setCompletedSessions(sessionsData.length);
    }

    // Fetch recent activities
    await fetchRecentActivities();
  };

  const fetchAnalyticsData = async () => {
    if (!user) return;

    setLoading(true);
    const daysBack = 90; // Always fetch 90 days of data
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysBack);

    const { data, error } = await supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', startDate.toISOString().split('T')[0])
      .order('date', { ascending: true });

    if (error) {
      console.error('Error fetching analytics data:', error);
    } else {
      // Transform data for charts
      const chartData = (data || []).map(entry => ({
        date: entry.date,
        mood: entry.mood_score,
        energy: entry.energy_level,
        stress: entry.stress_level,
        anxiety: entry.anxiety_level,
        formattedDate: new Date(entry.date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        })
      }));

      setAnalyticsData(chartData);
    }
    setLoading(false);
  };

  const fetchRecentActivities = async () => {
    if (!user) return;

    const activities: RecentActivity[] = [];

    try {
      // Fetch recent mood entries
      const { data: moodEntries } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3);

      if (moodEntries) {
        moodEntries.forEach(entry => {
          activities.push({
            id: `mood-${entry.id}`,
            type: 'journal',
            title: 'Mood Journal Entry',
            description: `Mood: ${entry.mood_score}/10, Energy: ${entry.energy_level}/10`,
            timestamp: entry.created_at || entry.date,
            color: 'bg-green-500'
          });
        });
      }

      // Fetch recent chat sessions
      const { data: chatSessions } = await supabase
        .from('chat_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3);

      if (chatSessions) {
        chatSessions.forEach(session => {
          activities.push({
            id: `chat-${session.id}`,
            type: 'chat',
            title: 'AI Chat Session',
            description: session.completed ? 'Session completed' : 'Session in progress',
            timestamp: session.created_at,
            color: 'bg-blue-500'
          });
        });
      }

      // Fetch recent community posts
      const { data: communityPosts } = await supabase
        .from('community_posts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(2);

      if (communityPosts) {
        communityPosts.forEach(post => {
          activities.push({
            id: `community-${post.id}`,
            type: 'community',
            title: 'Community Post',
            description: post.title || 'Shared a post in the community',
            timestamp: post.created_at,
            color: 'bg-purple-500'
          });
        });
      }

      // Sort all activities by timestamp and take the most recent 5
      const sortedActivities = activities
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5);

      setRecentActivities(sortedActivities);
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      // Fallback to empty array if there's an error
      setRecentActivities([]);
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;

    return time.toLocaleDateString();
  };

  const addTodo = () => {
    if (newTodoText.trim()) {
      const newTodo: WellnessTodo = {
        id: Date.now().toString(),
        text: newTodoText.trim(),
        completed: false
      };
      setWellnessTodos([...wellnessTodos, newTodo]);
      setNewTodoText('');
    }
  };

  const toggleTodo = (id: string) => {
    setWellnessTodos(wellnessTodos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  // Generate mood distribution data for pie chart
  const getMoodDistribution = () => {
    if (analyticsData.length === 0) return [];

    return [
      {
        category: 'Great (8-10)',
        value: analyticsData.filter(e => e.mood >= 8).length,
        color: '#10b981'
      },
      {
        category: 'Good (6-7)',
        value: analyticsData.filter(e => e.mood >= 6 && e.mood < 8).length,
        color: '#3b82f6'
      },
      {
        category: 'Okay (4-5)',
        value: analyticsData.filter(e => e.mood >= 4 && e.mood < 6).length,
        color: '#f59e0b'
      },
      {
        category: 'Low (1-3)',
        value: analyticsData.filter(e => e.mood < 4).length,
        color: '#ef4444'
      }
    ].filter(item => item.value > 0);
  };

  const viewsData = getMoodDistribution();

  const getStageDisplay = (stage: string) => {
    const stages = {
      'beginning': { label: 'Getting Started', color: 'bg-blue-100 text-blue-800' },
      'exploring': { label: 'Exploring', color: 'bg-green-100 text-green-800' },
      'growing': { label: 'Growing', color: 'bg-purple-100 text-purple-800' },
      'thriving': { label: 'Thriving', color: 'bg-yellow-100 text-yellow-800' }
    };
    return stages[stage as keyof typeof stages] || stages.beginning;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-pink-100">
      <div className="container mx-auto px-6 py-8">
        {/* Header matching the image */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
            <p className="text-gray-600 mt-1">Monitor your mental wellness and system performance</p>
          </div>
          <div className="flex items-center space-x-3">
            {/* <Badge variant="outline" className="text-sm">Last 30 days</Badge> */}
            <Button
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => window.open('tel:988', '_self')}
            >
              <Phone className="w-4 h-4 mr-2" />
              Crisis Hotline: 988
            </Button>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white" onClick={() => onTabChange('chat')}>
              <Plus className="w-4 h-4 mr-2" />
              New Session
            </Button>
          </div>
        </div>



        {/* Stats Cards Row - 4 metric cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-gentle">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-therapeutic/10 rounded-xl">
                  <MessageCircle className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Completed Sessions</p>
                  <p className="text-2xl font-bold">{completedSessions}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-gentle">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-healing/10 rounded-xl">
                  <TrendingUp className="h-6 w-6 text-healing" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Progress</p>
                  <p className="text-2xl font-bold">{journey?.progress_percentage || 0}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-gentle">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-community/10 rounded-xl">
                  <Calendar className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Days Active</p>
                  <p className="text-2xl font-bold">
                    {journey ? Math.floor((new Date().getTime() - new Date(journey.created_at).getTime()) / (1000 * 60 * 60 * 24)) : 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-gentle">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-accent rounded-xl">
                  <Award className="h-6 w-6 text-accent-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Current Stage</p>
                  <Badge className={`${getStageDisplay(journey?.current_stage || 'beginning').color} mt-1`}>
                    {getStageDisplay(journey?.current_stage || 'beginning').label}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Analytics and Sidebar Row */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Performance Analytics - Left side (3/5 width) */}
          <div className="lg:col-span-3">
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl text-gray-900">Performance Analytics</CardTitle>
                    <CardDescription>Mental wellness execution trends and system metrics (Last 90 days)</CardDescription>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={analyticsTab === 'workflows' ? "text-purple-600" : "text-gray-500"}
                      onClick={() => setAnalyticsTab('workflows')}
                    >
                      Energy level
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={analyticsTab === 'sessions' ? "text-purple-600" : "text-gray-500"}
                      onClick={() => setAnalyticsTab('sessions')}
                    >
                      Stress and Anxiety level
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={analyticsTab === 'views' ? "text-purple-600" : "text-gray-500"}
                      onClick={() => setAnalyticsTab('views')}
                    >
                      Mood distribution
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  {loading ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <RefreshCw className="h-8 w-8 mx-auto mb-2 animate-spin text-purple-600" />
                        <p className="text-sm text-gray-500">Loading analytics...</p>
                      </div>
                    </div>
                  ) : analyticsData.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <BarChart className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                        <h3 className="text-lg font-semibold mb-2 text-gray-600">No Data Available</h3>
                        <p className="text-gray-500 text-center">
                          Start tracking your mood daily to see analytics here.
                        </p>
                      </div>
                    </div>
                  ) : analyticsTab === 'workflows' ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={analyticsData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                        <CartesianGrid
                          strokeDasharray="2 2"
                          stroke="#d1d5db"
                          opacity={0.5}
                          horizontal={true}
                          vertical={true}
                        />
                        <XAxis
                          dataKey="formattedDate"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12, fill: '#9ca3af' }}
                          interval="preserveStartEnd"
                          angle={-45}
                          textAnchor="end"
                          height={60}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12, fill: '#9ca3af' }}
                          domain={[0, 10]}
                          ticks={[0, 3, 6, 9, 10]}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                            fontSize: '12px'
                          }}
                          formatter={(value, name) => [value, name === 'mood' ? 'Mood' : 'Energy']}
                          labelFormatter={(label) => `Date: ${label}`}
                        />
                        <Line
                          type="monotone"
                          dataKey="mood"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          dot={{ fill: '#3b82f6', strokeWidth: 0, r: 3 }}
                          activeDot={{ r: 5, stroke: '#3b82f6', strokeWidth: 2, fill: '#3b82f6' }}
                          name="mood"
                        />
                        <Line
                          type="monotone"
                          dataKey="energy"
                          stroke="#10b981"
                          strokeWidth={2}
                          dot={{ fill: '#10b981', strokeWidth: 0, r: 3 }}
                          activeDot={{ r: 5, stroke: '#10b981', strokeWidth: 2, fill: '#10b981' }}
                          name="energy"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : analyticsTab === 'sessions' ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analyticsData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                        <CartesianGrid
                          strokeDasharray="2 2"
                          stroke="#d1d5db"
                          opacity={0.5}
                          horizontal={true}
                          vertical={true}
                        />
                        <XAxis
                          dataKey="formattedDate"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12, fill: '#9ca3af' }}
                          interval="preserveStartEnd"
                          angle={-45}
                          textAnchor="end"
                          height={60}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12, fill: '#9ca3af' }}
                          domain={[0, 10]}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                            fontSize: '12px'
                          }}
                          formatter={(value, name) => [value, name]}
                          labelFormatter={(label) => `Date: ${label}`}
                        />
                        <Area
                          type="monotone"
                          dataKey="stress"
                          stackId="1"
                          stroke="#f59e0b"
                          fill="#f59e0b"
                          fillOpacity={0.6}
                          name="Stress"
                        />
                        <Area
                          type="monotone"
                          dataKey="anxiety"
                          stackId="2"
                          stroke="#8b5cf6"
                          fill="#8b5cf6"
                          fillOpacity={0.6}
                          name="Anxiety"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : analyticsTab === 'views' && viewsData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                        <Pie
                          data={viewsData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {viewsData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                            fontSize: '12px'
                          }}
                          formatter={(value, name) => [`${value} days`, name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <PieChartIcon className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                        <p className="text-gray-500">No mood distribution data available</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar - Todo & Emergency Support */}
          <div className="lg:col-span-2 space-y-6">
            {/* React Todo Component - Now First */}
            <Card className="border-0 shadow-sm bg-gray-50">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-bold text-gray-900">
                  Wellness Todo Component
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
                    Add
                  </Button>
                </div>

                {/* Todo list - Max 3 visible with scrollable overflow */}
                <div className="space-y-3 max-h-58 overflow-y-auto">
                  {wellnessTodos.map((todo, index) => (
                    <div
                      key={todo.id}
                      className={`flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg transition-colors ${index >= 3 ? 'border-t border-gray-200 pt-3 mt-3' : ''
                        }`}
                      style={{
                        display: index < 3 ? 'flex' : wellnessTodos.length > 3 ? 'flex' : 'flex'
                      }}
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
                  ))}

                </div>
              </CardContent>
            </Card>



          </div>
        </div>

        {/* Bottom Section - Quick Actions and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Quick Actions - Left side */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-4">
              {/* Journal Card */}
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group" onClick={() => onTabChange('journal')}>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-green-100 rounded-lg group-hover:scale-110 transition-transform">
                      <BookOpen className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Journal</h3>
                      <p className="text-sm text-gray-600">Track your daily mood and thoughts</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* View Progress Card */}
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group" onClick={() => onTabChange('journey')}>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-orange-100 rounded-lg group-hover:scale-110 transition-transform">
                      <AlertTriangle className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">View Progress</h3>
                      <p className="text-sm text-gray-600">Check your wellness journey</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Community Card */}
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer group" onClick={() => onTabChange('community')}>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-purple-100 rounded-lg group-hover:scale-110 transition-transform">
                      <Users className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Community</h3>
                      <p className="text-sm text-gray-600">Connect with others on similar journeys</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Recent Activity - Right side */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                {recentActivities.length > 0 ? (
                  <div className="space-y-4">
                    {recentActivities.map((activity) => (
                      <div key={activity.id} className="flex items-center space-x-3">
                        <div className={`w-2 h-2 ${activity.color} rounded-full`}></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                          <div className="flex items-center space-x-2">
                            <p className="text-xs text-gray-500">{formatTimeAgo(activity.timestamp)}</p>
                            {activity.description && (
                              <>
                                <span className="text-xs text-gray-400">•</span>
                                <p className="text-xs text-gray-500">{activity.description}</p>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">No recent activity</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Start by creating a journal entry or joining the community
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;