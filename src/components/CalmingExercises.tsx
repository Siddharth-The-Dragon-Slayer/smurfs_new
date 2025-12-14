import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Wind, 
  Heart, 
  Play, 
  Pause, 
  RotateCcw
} from "lucide-react";

const CalmingExercises = () => {
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathingTimer, setBreathingTimer] = useState(0);
  const [breathingCycle, setBreathingCycle] = useState(0);
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [selectedBreathingType, setSelectedBreathingType] = useState('4-7-8');

  const breathingPatterns = {
    '4-7-8': { inhale: 4, hold: 7, exhale: 8, name: '4-7-8 Breathing', description: 'Calming technique for anxiety and sleep' },
    '4-4-4': { inhale: 4, hold: 4, exhale: 4, name: 'Box Breathing', description: 'Military technique for focus and stress relief' },
    '6-2-6': { inhale: 6, hold: 2, exhale: 6, name: 'Coherent Breathing', description: 'Balances nervous system' }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isBreathingActive) {
      const pattern = breathingPatterns[selectedBreathingType as keyof typeof breathingPatterns];
      let phaseDuration: number;
      
      switch (breathingPhase) {
        case 'inhale':
          phaseDuration = pattern.inhale;
          break;
        case 'hold':
          phaseDuration = pattern.hold;
          break;
        case 'exhale':
          phaseDuration = pattern.exhale;
          break;
      }

      interval = setInterval(() => {
        setBreathingTimer(prev => {
          if (prev >= phaseDuration) {
            // Move to next phase
            if (breathingPhase === 'inhale') {
              setBreathingPhase('hold');
            } else if (breathingPhase === 'hold') {
              setBreathingPhase('exhale');
            } else {
              setBreathingPhase('inhale');
              setBreathingCycle(prev => prev + 1);
            }
            return 0;
          }
          return prev + 0.1;
        });
      }, 100);
    }

    return () => clearInterval(interval);
  }, [isBreathingActive, breathingPhase, selectedBreathingType]);

  const startBreathing = () => {
    setIsBreathingActive(true);
    setBreathingTimer(0);
    setBreathingCycle(0);
    setBreathingPhase('inhale');
  };

  const pauseBreathing = () => {
    setIsBreathingActive(false);
  };

  const resetBreathing = () => {
    setIsBreathingActive(false);
    setBreathingTimer(0);
    setBreathingCycle(0);
    setBreathingPhase('inhale');
  };

  const getBreathingProgress = () => {
    const pattern = breathingPatterns[selectedBreathingType as keyof typeof breathingPatterns];
    let phaseDuration: number;
    
    switch (breathingPhase) {
      case 'inhale':
        phaseDuration = pattern.inhale;
        break;
      case 'hold':
        phaseDuration = pattern.hold;
        break;
      case 'exhale':
        phaseDuration = pattern.exhale;
        break;
    }
    
    return (breathingTimer / phaseDuration) * 100;
  };

  const getPhaseInstruction = () => {
    switch (breathingPhase) {
      case 'inhale':
        return 'Breathe In';
      case 'hold':
        return 'Hold';
      case 'exhale':
        return 'Breathe Out';
    }
  };



  return (
    <div className="min-h-screen bg-gradient-calm p-4 bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="container mx-auto max-w-4xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Breathing Exercises</h1>
          <p className="text-muted-foreground">
            Guided breathing techniques to help you find peace and reduce stress
          </p>
        </div>

        <Card className="border-0 shadow-gentle">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Wind className="h-6 w-6 text-blue-500" />
              <span>Breathing Exercises</span>
            </CardTitle>
            <CardDescription>
              Choose a breathing pattern and follow the guided animation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Breathing Pattern Selection */}
            <div className="space-y-3">
              <h3 className="font-medium">Choose a breathing pattern:</h3>
              <div className="grid gap-3">
                {Object.entries(breathingPatterns).map(([key, pattern]) => (
                  <Card 
                    key={key}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedBreathingType === key ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => setSelectedBreathingType(key)}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium">{pattern.name}</h4>
                          <p className="text-sm text-muted-foreground">{pattern.description}</p>
                        </div>
                        <Badge variant="outline">{key}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Breathing Animation */}
            <div className="text-center space-y-4">
              <div className="relative mx-auto w-48 h-48 flex items-center justify-center">
                <div 
                  className={`w-32 h-32 rounded-full border-4 border-blue-500 transition-all duration-1000 ${
                    isBreathingActive && breathingPhase === 'inhale' ? 'scale-125' : 
                    isBreathingActive && breathingPhase === 'exhale' ? 'scale-75' : 'scale-100'
                  }`}
                  style={{
                    background: `radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0.3) 100%)`
                  }}
                >
                  <div className="w-full h-full flex items-center justify-center">
                    <Heart className={`h-8 w-8 text-blue-500 ${isBreathingActive ? 'animate-pulse' : ''}`} />
                  </div>
                </div>
              </div>

              {isBreathingActive && (
                <div className="space-y-2">
                  <h3 className="text-xl font-medium">{getPhaseInstruction()}</h3>
                  <Progress value={getBreathingProgress()} className="w-full max-w-xs mx-auto" />
                  <p className="text-sm text-muted-foreground">
                    Cycle {breathingCycle + 1} • {breathingPhase}
                  </p>
                </div>
              )}

              {/* Controls */}
              <div className="flex justify-center space-x-2">
                {!isBreathingActive ? (
                  <Button onClick={startBreathing} className="bg-blue-500 hover:bg-blue-600">
                    <Play className="w-4 h-4 mr-2" />
                    Start
                  </Button>
                ) : (
                  <Button onClick={pauseBreathing} variant="outline">
                    <Pause className="w-4 h-4 mr-2" />
                    Pause
                  </Button>
                )}
                <Button onClick={resetBreathing} variant="outline">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CalmingExercises;