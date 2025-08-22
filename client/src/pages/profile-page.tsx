import { useParams } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { User, UserSkill, Skill, Review } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Star, MapPin, MessageCircle, Mail, Calendar } from "lucide-react";
import { Link } from "wouter";

type ProfileData = {
  user: User;
  skills: (UserSkill & { skill: Skill })[];
  reviews: (Review & { reviewer: User; skill: Skill })[];
};

export default function ProfilePage() {
  const params = useParams();
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const profileId = params.id || currentUser?.id;

  const { data: profileData, isLoading } = useQuery<ProfileData>({
    queryKey: ["/api/users", profileId, "profile"],
    enabled: !!profileId,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (receiverId: string) => {
      const res = await apiRequest("POST", "/api/messages", {
        receiverId,
        content: "Hi! I'm interested in learning from you. Let's connect!"
      });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Message sent!",
        description: "Your message has been sent successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-32 bg-slate-200 rounded-lg"></div>
            <div className="h-64 bg-slate-200 rounded-lg"></div>
            <div className="h-48 bg-slate-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-12 text-center">
              <h1 className="text-2xl font-bold text-slate-900 mb-4">Profile not found</h1>
              <p className="text-slate-600 mb-6">The profile you're looking for doesn't exist.</p>
              <Link href="/">
                <Button>Go back home</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const { user, skills, reviews } = profileData;
  const isOwnProfile = currentUser?.id === user.id;
  const teachingSkills = skills.filter(s => s.isTeaching);
  const learningSkills = skills.filter(s => s.isLearning);
  
  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  const handleSendMessage = () => {
    if (currentUser && user.id !== currentUser.id) {
      sendMessageMutation.mutate(user.id);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <Avatar className="w-24 h-24">
                <AvatarImage src={user.profileImage || ""} alt={`${user.firstName} ${user.lastName}`} />
                <AvatarFallback className="text-xl" data-testid="avatar-fallback">
                  {user.firstName[0]}{user.lastName[0]}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-slate-900 mb-2" data-testid="text-profile-name">
                  {user.firstName} {user.lastName}
                </h1>
                <p className="text-slate-600 mb-3">@{user.username}</p>
                
                {user.bio && (
                  <p className="text-slate-700 mb-4" data-testid="text-profile-bio">{user.bio}</p>
                )}
                
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 mb-4">
                  {user.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span data-testid="text-profile-location">{user.location}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {new Date(user.createdAt!).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    <span data-testid="text-profile-email">{user.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 mb-4">
                  {reviews.length > 0 && (
                    <div className="flex items-center gap-1">
                      <Star className="w-5 h-5 text-accent fill-current" />
                      <span className="font-medium" data-testid="text-average-rating">
                        {averageRating.toFixed(1)}
                      </span>
                      <span className="text-slate-500">({reviews.length} reviews)</span>
                    </div>
                  )}
                  
                  <div className="flex gap-2">
                    {user.isTeacher && (
                      <Badge variant="secondary" data-testid="badge-teacher">Teacher</Badge>
                    )}
                    {user.isLearner && (
                      <Badge variant="outline" data-testid="badge-learner">Learner</Badge>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  {!isOwnProfile && currentUser && (
                    <Button
                      onClick={handleSendMessage}
                      disabled={sendMessageMutation.isPending}
                      data-testid="button-send-message"
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
                    </Button>
                  )}
                  
                  {isOwnProfile && (
                    <Link href="/profile/edit">
                      <Button variant="outline" data-testid="button-edit-profile">
                        Edit Profile
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Skills */}
          <Card>
            <CardHeader>
              <CardTitle>Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <h3 className="font-medium text-slate-900 mb-3">Teaching ({teachingSkills.length})</h3>
                  {teachingSkills.length > 0 ? (
                    <div className="space-y-3">
                      {teachingSkills.map((userSkill) => (
                        <div key={userSkill.id} className="p-3 bg-slate-50 rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <Badge variant="secondary" data-testid={`badge-teaching-skill-${userSkill.skill.name}`}>
                              {userSkill.skill.name}
                            </Badge>
                            {userSkill.experienceLevel && (
                              <span className="text-xs text-slate-500 capitalize">
                                {userSkill.experienceLevel}
                              </span>
                            )}
                          </div>
                          {userSkill.description && (
                            <p className="text-sm text-slate-600">{userSkill.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 text-sm">No teaching skills listed</p>
                  )}
                </div>

                <div>
                  <h3 className="font-medium text-slate-900 mb-3">Learning ({learningSkills.length})</h3>
                  {learningSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {learningSkills.map((userSkill) => (
                        <Badge 
                          key={userSkill.id} 
                          variant="outline"
                          data-testid={`badge-learning-skill-${userSkill.skill.name}`}
                        >
                          {userSkill.skill.name}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 text-sm">No learning skills listed</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reviews */}
          <Card>
            <CardHeader>
              <CardTitle>Reviews ({reviews.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.slice(0, 3).map((review) => (
                    <div key={review.id} className="p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={review.reviewer.profileImage || ""} />
                            <AvatarFallback className="text-xs">
                              {review.reviewer.firstName[0]}{review.reviewer.lastName[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm" data-testid={`text-reviewer-${review.id}`}>
                              {review.reviewer.firstName} {review.reviewer.lastName}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {review.skill.name}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-accent fill-current" />
                          <span className="text-sm font-medium" data-testid={`text-rating-${review.id}`}>
                            {review.rating}
                          </span>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-sm text-slate-600" data-testid={`text-comment-${review.id}`}>
                          {review.comment}
                        </p>
                      )}
                      <p className="text-xs text-slate-500 mt-2">
                        {new Date(review.createdAt!).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">No reviews yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
