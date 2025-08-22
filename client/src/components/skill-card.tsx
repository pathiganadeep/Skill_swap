import { Skill } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Code, Palette, Camera, TrendingUp } from "lucide-react";

interface SkillCardProps {
  skill: Skill;
}

const iconMap: Record<string, React.ComponentType<any>> = {
  "Technology": Code,
  "Design": Palette,
  "Photography": Camera,
  "Business": TrendingUp,
};

export default function SkillCard({ skill }: SkillCardProps) {
  const IconComponent = iconMap[skill.category] || Code;
  
  // Mock data for demonstration
  const mockRating = 4.8;
  const mockTeacherCount = Math.floor(Math.random() * 200) + 10;

  return (
    <Card className="bg-slate-50 hover:bg-white hover:shadow-lg transition-all duration-200 cursor-pointer border border-transparent hover:border-slate-200">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <IconComponent className="text-white w-6 h-6" />
          </div>
          {skill.isPopular && (
            <Badge className="bg-secondary text-white text-xs px-2 py-1 rounded-full font-medium">
              Hot
            </Badge>
          )}
        </div>
        <h3 className="font-semibold text-lg mb-2" data-testid={`text-skill-name-${skill.id}`}>
          {skill.name}
        </h3>
        <p className="text-slate-600 text-sm mb-4" data-testid={`text-skill-description-${skill.id}`}>
          {skill.description || "Learn this skill from expert teachers"}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <div className="flex text-accent text-sm">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-4 h-4 ${i < Math.floor(mockRating) ? 'fill-current' : ''}`} 
                />
              ))}
            </div>
            <span className="text-slate-600 text-sm ml-2" data-testid={`text-skill-rating-${skill.id}`}>
              {mockRating}
            </span>
          </div>
          <span className="text-primary font-semibold" data-testid={`text-teacher-count-${skill.id}`}>
            {mockTeacherCount} Teachers
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
