import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, MapPin } from "lucide-react";
import { Link } from "wouter";

interface TeacherCardProps {
  teacher: {
    id: string;
    firstName: string;
    lastName: string;
    bio?: string;
    location?: string;
    profileImage?: string;
    skills?: string[];
    averageRating?: number;
    reviewCount?: number;
  };
}

export default function TeacherCard({ teacher }: TeacherCardProps) {
  const {
    id,
    firstName,
    lastName,
    bio,
    location,
    profileImage,
    skills = [],
    averageRating = 0,
    reviewCount = 0
  } = teacher;

  return (
    <Card className="bg-white hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex items-center space-x-4 mb-6">
          <Avatar className="w-16 h-16">
            <AvatarImage src={profileImage} alt={`${firstName} ${lastName}`} />
            <AvatarFallback data-testid={`avatar-${id}`}>
              {firstName[0]}{lastName[0]}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold text-lg" data-testid={`text-teacher-name-${id}`}>
              {firstName} {lastName}
            </h3>
            <p className="text-slate-600" data-testid={`text-teacher-title-${id}`}>
              Expert Teacher
            </p>
            <div className="flex items-center space-x-1 mt-1">
              <div className="flex text-accent text-sm">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < Math.floor(averageRating) ? 'fill-current' : ''}`} 
                  />
                ))}
              </div>
              <span className="text-slate-600 text-sm ml-2" data-testid={`text-teacher-rating-${id}`}>
                {averageRating} ({reviewCount} reviews)
              </span>
            </div>
          </div>
        </div>
        
        {skills.length > 0 && (
          <div className="mb-4">
            <h4 className="font-medium text-slate-900 mb-2">Teaches:</h4>
            <div className="flex flex-wrap gap-2">
              {skills.slice(0, 3).map((skill, index) => (
                <Badge 
                  key={index} 
                  variant="secondary" 
                  className="text-xs"
                  data-testid={`badge-skill-${skill.toLowerCase()}-${id}`}
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        {bio && (
          <p className="text-slate-600 text-sm mb-6" data-testid={`text-teacher-bio-${id}`}>
            {bio}
          </p>
        )}
        
        <div className="flex items-center justify-between">
          {location && (
            <div className="text-sm text-slate-500 flex items-center">
              <MapPin className="w-4 h-4 mr-1" />
              <span data-testid={`text-teacher-location-${id}`}>{location}</span>
            </div>
          )}
          <Link href={`/profile/${id}`}>
            <Button 
              size="sm" 
              className="font-medium"
              data-testid={`button-view-profile-${id}`}
            >
              View Profile
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
