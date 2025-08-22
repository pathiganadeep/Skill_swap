import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Lightbulb, Star } from "lucide-react";

interface HeroSectionProps {
  onGetStarted: () => void;
}

export default function HeroSection({ onGetStarted }: HeroSectionProps) {
  return (
    <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            Learn Any Skill,<br/>
            <span className="text-primary">Teach Your Expertise</span>
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            Connect with like-minded learners and experts. Swap skills, build relationships, 
            and grow together in our vibrant community.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg" 
              className="text-lg px-8 py-4 shadow-lg"
              onClick={onGetStarted}
              data-testid="button-start-learning"
            >
              Start Learning
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="text-lg px-8 py-4 border-2 border-primary text-primary hover:bg-primary hover:text-white"
              onClick={onGetStarted}
              data-testid="button-become-teacher"
            >
              Become a Teacher
            </Button>
          </div>
          
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <Card className="bg-white shadow-sm">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Users className="text-primary text-xl" />
                </div>
                <h3 className="font-semibold text-lg mb-2">10K+ Active Users</h3>
                <p className="text-slate-600">Join our growing community of learners and teachers</p>
              </CardContent>
            </Card>
            
            <Card className="bg-white shadow-sm">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Lightbulb className="text-secondary text-xl" />
                </div>
                <h3 className="font-semibold text-lg mb-2">500+ Skills</h3>
                <p className="text-slate-600">From coding to cooking, find any skill you want to learn</p>
              </CardContent>
            </Card>
            
            <Card className="bg-white shadow-sm">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Star className="text-accent text-xl" />
                </div>
                <h3 className="font-semibold text-lg mb-2">4.9 Rating</h3>
                <p className="text-slate-600">Highly rated by our community members</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
