import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  BookOpen,
  Calendar as CalendarIcon,
  Save,
  Heart,
  Zap,
  Brain,
  Shield,
  TrendingUp,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { format, isToday, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface MoodEntry {
  id: string;
  date: string;
  mood_score: number;
  energy_level: number;
  stress_level: number;
  anxiety_level: number;
  notes: string | null;
}

const DailyJournal = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [moodScore, setMoodScore] = useState([7]);
  const [energyLevel, setEnergyLevel] = useState([7]);
  const [stressLevel, setStressLevel] = useState([3]);
  const [anxietyLevel, setAnxietyLevel] = useState([3]);
  const [notes, setNotes] = useState("");
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [currentEntry, setCurrentEntry] = useState<MoodEntry | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);

  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadEntries();
    }
  }, [user]);

  useEffect(() => {
    loadEntryForDate(selectedDate);
  }, [selectedDate, entries]);

  // Auto-resize textarea when notes content changes
  useEffect(() => {
    const textarea = document.querySelector('textarea[placeholder*="How was your day"]') as HTMLTextAreaElement;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = textarea.scrollHeight + 'px';
    }
  }, [notes]);

  const loadEntries = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', user?.id)
        .order('date', { ascending: false })
        .limit(30);

      if (error) throw error;
      setEntries(data || []);
    } catch (error) {
      console.error('Error loading entries:', error);
      toast({
        title: "Error",
        description: "Failed to load journal entries",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadEntryForDate = (date: Date) => {
    const dateString = format(date, 'yyyy-MM-dd');
    const entry = entries.find(e => e.date === dateString);

    if (entry) {
      setCurrentEntry(entry);
      setMoodScore([entry.mood_score]);
      setEnergyLevel([entry.energy_level]);
      setStressLevel([entry.stress_level]);
      setAnxietyLevel([entry.anxiety_level]);
      setNotes(entry.notes || "");
    } else {
      setCurrentEntry(null);
      setMoodScore([7]);
      setEnergyLevel([7]);
      setStressLevel([3]);
      setAnxietyLevel([3]);
      setNotes("");
    }
  };

  const saveEntry = async () => {
    if (!user) return;

    setIsSaving(true);
    try {
      const entryData = {
        user_id: user.id,
        date: format(selectedDate, 'yyyy-MM-dd'),
        mood_score: moodScore[0],
        energy_level: energyLevel[0],
        stress_level: stressLevel[0],
        anxiety_level: anxietyLevel[0],
        notes: notes.trim() || null
      };

      const { error } = await supabase
        .from('mood_entries')
        .upsert(entryData, {
          onConflict: 'user_id,date',
          ignoreDuplicates: false
        });

      if (error) throw error;

      toast({
        title: "Entry Saved",
        description: `Your journal entry for ${format(selectedDate, 'MMM dd, yyyy')} has been saved.`
      });

      // Reload entries to update the list
      await loadEntries();
    } catch (error) {
      console.error('Error saving entry:', error);
      toast({
        title: "Error",
        description: "Failed to save journal entry",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getMoodColor = (score: number) => {
    if (score <= 3) return "bg-red-500";
    if (score <= 5) return "bg-orange-500";
    if (score <= 7) return "bg-yellow-500";
    return "bg-green-500";
  };

  const getMoodLabel = (score: number) => {
    if (score <= 2) return "Very Low";
    if (score <= 4) return "Low";
    if (score <= 6) return "Moderate";
    if (score <= 8) return "Good";
    return "Excellent";
  };

  const scrollLeft = () => {
    const container = document.getElementById('entries-container');
    if (container) {
      const cardWidth = 272; // 264px width + 8px margin
      const newPosition = Math.max(0, scrollPosition - cardWidth * 2);
      container.scrollTo({ left: newPosition, behavior: 'smooth' });
      setScrollPosition(newPosition);
    }
  };

  const scrollRight = () => {
    const container = document.getElementById('entries-container');
    if (container) {
      const cardWidth = 272; // 264px width + 8px margin
      const maxScroll = container.scrollWidth - container.clientWidth;
      const newPosition = Math.min(maxScroll, scrollPosition + cardWidth * 2);
      container.scrollTo({ left: newPosition, behavior: 'smooth' });
      setScrollPosition(newPosition);
    }
  };

  const canScrollLeft = scrollPosition > 0;
  const canScrollRight = () => {
    const container = document.getElementById('entries-container');
    if (!container) return false;
    return scrollPosition < container.scrollWidth - container.clientWidth;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100  via-white to-pink-100   p-6">
      <div className="w-full">
        {/* Main Journal Entry */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              {/* Date Selection Header */}
              <CardHeader className="border-b bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Today's Entry</CardTitle>
                    <CardDescription className="text-blue-100">
                      {format(selectedDate, 'EEEE, MMMM dd, yyyy')}
                    </CardDescription>
                  </div>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-white/20">
                        <CalendarIcon className="w-4 h-4 mr-2" />
                        Change Date
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => date && setSelectedDate(date)}
                        disabled={(date) => date > new Date()}
                        initialFocus
                        className="p-2"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </CardHeader>

              <CardContent className="p-6 space-y-8">
                {/* Mood Tracking Section - Now at the top */}
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">How are you feeling today?</h3>
                  
                  {/* Mood Sliders in a horizontal grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Mood */}
                    <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-4 rounded-lg border border-pink-100">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Heart className="w-5 h-5 text-pink-500" />
                          <Label className="font-semibold text-gray-700">Overall Mood</Label>
                        </div>
                        <Badge className={`${getMoodColor(moodScore[0])} text-white px-3 py-1`}>
                          {getMoodLabel(moodScore[0])}
                        </Badge>
                      </div>
                      <Slider
                        value={moodScore}
                        onValueChange={setMoodScore}
                        max={10}
                        min={1}
                        step={1}
                        className="w-full mb-2"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Very Low</span>
                        <span className="font-medium">{moodScore[0]}/10</span>
                        <span>Excellent</span>
                      </div>
                    </div>

                    {/* Energy */}
                    <div className="bg-gradient-to-r from-yellow-50 to-amber-50 p-4 rounded-lg border border-yellow-100">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Zap className="w-5 h-5 text-yellow-500" />
                          <Label className="font-semibold text-gray-700">Energy Level</Label>
                        </div>
                        <Badge variant="outline" className="bg-white">{energyLevel[0]}/10</Badge>
                      </div>
                      <Slider
                        value={energyLevel}
                        onValueChange={setEnergyLevel}
                        max={10}
                        min={1}
                        step={1}
                        className="w-full mb-2"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Exhausted</span>
                        <span>Energized</span>
                      </div>
                    </div>

                    {/* Stress */}
                    <div className="bg-gradient-to-r from-red-50 to-orange-50 p-4 rounded-lg border border-red-100">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Brain className="w-5 h-5 text-red-500" />
                          <Label className="font-semibold text-gray-700">Stress</Label>
                        </div>
                        <Badge variant="outline" className="bg-white">{stressLevel[0]}/10</Badge>
                      </div>
                      <Slider
                        value={stressLevel}
                        onValueChange={setStressLevel}
                        max={10}
                        min={1}
                        step={1}
                        className="w-full mb-2"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Calm</span>
                        <span>Stressed</span>
                      </div>
                    </div>

                    {/* Anxiety */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <Shield className="w-5 h-5 text-blue-500" />
                          <Label className="font-semibold text-gray-700">Anxiety</Label>
                        </div>
                        <Badge variant="outline" className="bg-white">{anxietyLevel[0]}/10</Badge>
                      </div>
                      <Slider
                        value={anxietyLevel}
                        onValueChange={setAnxietyLevel}
                        max={10}
                        min={1}
                        step={1}
                        className="w-full mb-2"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Calm</span>
                        <span>Anxious</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Daily Reflection Section - Now below mood tracking */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Daily Reflection</h3>
                  <div className="bg-gradient-to-r from-gray-50 to-slate-50 p-4 rounded-lg border">
                    <Textarea
                      placeholder="How was your day? What are you grateful for? Any thoughts or feelings you'd like to record..."
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        // Auto-expand textarea
                        e.target.style.height = 'auto';
                        e.target.style.height = e.target.scrollHeight + 'px';
                      }}
                      className="min-h-[120px] resize-none border-0 bg-transparent focus:ring-0 text-gray-700 placeholder:text-gray-400 overflow-hidden"
                      style={{ height: 'auto' }}
                      onInput={(e) => {
                        const target = e.target as HTMLTextAreaElement;
                        target.style.height = 'auto';
                        target.style.height = target.scrollHeight + 'px';
                      }}
                    />
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end pt-4 border-t">
                  <Button
                    onClick={saveEntry}
                    disabled={isSaving}
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-8 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <Save className={`w-4 h-4 mr-2 ${isSaving ? 'animate-spin' : ''}`} />
                    {isSaving ? "Saving..." : "Save Entry"}
                  </Button>
                </div>
              </CardContent>
            </Card>

        {/* Saved Entries - Horizontal Display with Navigation */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm mt-6">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-t-lg">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5" />
                  <span>Saved Entries</span>
                </CardTitle>
                <CardDescription className="text-indigo-100">
                  {/* Recent entries from your journaling journey */}
                </CardDescription>
              </div>
              {entries.length > 3 && (
                <div className="flex items-center space-x-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={scrollLeft}
                    disabled={!canScrollLeft}
                    className="bg-white/20 hover:bg-white/30 text-white border-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={scrollRight}
                    disabled={!canScrollRight()}
                    className="bg-white/20 hover:bg-white/30 text-white border-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {isLoading ? (
              <div className="flex justify-center items-center py-8">
                <div className="animate-pulse flex space-x-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="w-64 h-32 bg-gray-200 rounded-lg"></div>
                  ))}
                </div>
              </div>
            ) : entries.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p className="font-medium mb-2">No entries yet</p>
                <p className="text-sm">Start journaling to see your history here!</p>
              </div>
            ) : (
              <div className="relative">
                <div 
                  id="entries-container"
                  className="overflow-x-auto scrollbar-hide"
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                  onScroll={(e) => setScrollPosition(e.currentTarget.scrollLeft)}
                >
                  <div className="flex space-x-4 pb-4" style={{ width: 'max-content' }}>
                    {entries.map((entry) => (
                      <div
                        key={entry.id}
                        className={`flex-shrink-0 w-64 p-4 rounded-lg border cursor-pointer transition-all duration-200 hover:shadow-md ${
                          entry.date === format(selectedDate, 'yyyy-MM-dd')
                            ? 'bg-blue-50 border-blue-200 shadow-md'
                            : 'bg-white hover:bg-gray-50 border-gray-200'
                        }`}
                        onClick={() => setSelectedDate(parseISO(entry.date))}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-semibold text-gray-800 text-sm">
                            {format(parseISO(entry.date), 'MMM dd, yyyy')}
                          </span>
                          {isToday(parseISO(entry.date)) && (
                            <Badge className="bg-blue-500 text-white text-xs">Today</Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 mb-3">
                          <div className="flex items-center space-x-1 text-xs">
                            <Heart className="w-3 h-3 text-pink-500" />
                            <span className="text-gray-600">Mood</span>
                            <Badge className={`${getMoodColor(entry.mood_score)} text-white text-xs px-1`}>
                              {entry.mood_score}
                            </Badge>
                          </div>
                          <div className="flex items-center space-x-1 text-xs">
                            <Zap className="w-3 h-3 text-yellow-500" />
                            <span className="text-gray-600">Energy</span>
                            <Badge variant="outline" className="text-xs px-1">
                              {entry.energy_level}
                            </Badge>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mb-3">
                          <div className="flex items-center space-x-1 text-xs">
                            <Brain className="w-3 h-3 text-red-500" />
                            <span className="text-gray-600">Stress</span>
                            <span className="text-xs font-medium">{entry.stress_level}</span>
                          </div>
                          <div className="flex items-center space-x-1 text-xs">
                            <Shield className="w-3 h-3 text-blue-500" />
                            <span className="text-gray-600">Anxiety</span>
                            <span className="text-xs font-medium">{entry.anxiety_level}</span>
                          </div>
                        </div>

                        {entry.notes && (
                          <div className="mt-3 pt-3 border-t border-gray-100">
                            <p className="text-xs text-gray-600 line-clamp-2 italic">
                              "{entry.notes.substring(0, 60)}{entry.notes.length > 60 ? '...' : ''}"
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DailyJournal;