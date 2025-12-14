import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, TrendingUp, Calendar, Award } from "lucide-react";

interface HomePageProps {
  onNavigate: (tab: string) => void;
}

const HomePage = ({ onNavigate }: HomePageProps) => {
  // Mock data - replace with actual data from your state/props
  const completedSessions = 0;
  const journey = {
    progress_percentage: 0,
    created_at: new Date().toISOString(),
    current_stage: 'beginning'
  };

  const getStageDisplay = (stage: string) => {
    switch (stage) {
      case 'beginning':
        return { label: 'Getting Started', color: 'bg-blue-100 text-blue-800' };
      case 'progress':
        return { label: 'In Progress', color: 'bg-yellow-100 text-yellow-800' };
      case 'advanced':
        return { label: 'Advanced', color: 'bg-green-100 text-green-800' };
      default:
        return { label: 'Getting Started', color: 'bg-blue-100 text-blue-800' };
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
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
      </div>
    </div>
  );
};

export default HomePage;