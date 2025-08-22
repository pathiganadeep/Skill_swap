import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { UserSkill, Skill, Message, User } from "@shared/schema";
import Navbar from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Presentation, Users, MessageCircle, BookOpen, Star } from "lucide-react";
import { Link } from "wouter";

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: userSkills = [] } = useQuery<(UserSkill & { skill: Skill })[]>({
    queryKey: ["/api/users", user?.id, "skills"],
    enabled: !!user?.id,
  });

  const { data: messages = [] } = useQuery<(Message & { sender: User; receiver: User })[]>({
    queryKey: ["/api/messages"],
    enabled: !!user?.id,
  });

  const teachingSkills = userSkills.filter(us => us.isTeaching);
  const learningSkills = userSkills.filter(us => us.isLearning);
  const unreadMessages = messages.filter(m => !m.isRead && m.receiverId === user?.id);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900" data-testid="text-dashboard-title">
            Welcome back, {user.firstName}!
          </h1>
          <p className="text-slate-600 mt-2">Here's what's happening in your learning journey</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Dashboard</CardTitle>
              </CardHeader>
              <CardContent>
                <nav className="space-y-2">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-primary bg-blue-50"
                    data-testid="button-nav-overview"
                  >
                    <BookOpen className="w-4 h-4 mr-3" />
                    Overview
                  </Button>
                  <Link href="/profile">
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start text-slate-600 hover:text-slate-900"
                      data-testid="button-nav-profile"
                    >
                      <Users className="w-4 h-4 mr-3" />
                      My Profile
                    </Button>
                  </Link>
                  <Link href="/browse">
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start text-slate-600 hover:text-slate-900"
                      data-testid="button-nav-learning"
                    >
                      <GraduationCap className="w-4 h-4 mr-3" />
                      Learning
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start text-slate-600 hover:text-slate-900"
                    data-testid="button-nav-teaching"
                  >
                    <Presentation className="w-4 h-4 mr-3" />
                    Teaching
                  </Button>
                  <Link href="/messages">
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start text-slate-600 hover:text-slate-900"
                      data-testid="button-nav-messages"
                    >
                      <MessageCircle className="w-4 h-4 mr-3" />
                      Messages
                      {unreadMessages.length > 0 && (
                        <Badge variant="destructive" className="ml-auto text-xs" data-testid="badge-unread-count">
                          {unreadMessages.length}
                        </Badge>
                      )}
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start text-slate-600 hover:text-slate-900"
                    data-testid="button-nav-reviews"
                  >
                    <Star className="w-4 h-4 mr-3" />
                    Reviews
                  </Button>
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-600 text-sm">Skills Learning</p>
                      <p className="text-2xl font-bold text-slate-900" data-testid="text-learning-count">
                        {learningSkills.length}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <GraduationCap className="text-primary" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-600 text-sm">Skills Teaching</p>
                      <p className="text-2xl font-bold text-slate-900" data-testid="text-teaching-count">
                        {teachingSkills.length}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                      <Presentation className="text-secondary" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-600 text-sm">Messages</p>
                      <p className="text-2xl font-bold text-slate-900" data-testid="text-message-count">
                        {messages.length}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                      <MessageCircle className="text-accent" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Skills Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Your Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium text-slate-900 mb-3">Teaching ({teachingSkills.length})</h3>
                    {teachingSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {teachingSkills.map((userSkill) => (
                          <Badge key={userSkill.id} variant="secondary" data-testid={`badge-teaching-${userSkill.skill.name}`}>
                            {userSkill.skill.name}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500 text-sm">No teaching skills yet. Share your expertise!</p>
                    )}
                  </div>

                  <div>
                    <h3 className="font-medium text-slate-900 mb-3">Learning ({learningSkills.length})</h3>
                    {learningSkills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {learningSkills.map((userSkill) => (
                          <Badge key={userSkill.id} variant="outline" data-testid={`badge-learning-${userSkill.skill.name}`}>
                            {userSkill.skill.name}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500 text-sm">No learning skills yet. Start your journey!</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-4 mt-6">
                  <Link href="/browse">
                    <Button variant="outline" data-testid="button-add-learning">
                      Add Learning Skill
                    </Button>
                  </Link>
                  <Link href="/profile">
                    <Button data-testid="button-add-teaching">
                      Add Teaching Skill
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activities */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {messages.slice(0, 3).length > 0 ? (
                    messages.slice(0, 3).map((message) => (
                      <div key={message.id} className="flex items-start space-x-4 p-4 bg-slate-50 rounded-lg">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                        <div className="flex-1">
                          <p className="font-medium" data-testid={`text-activity-${message.id}`}>
                            {message.senderId === user.id ? 
                              `You sent a message to ${message.receiver.firstName}` :
                              `New message from ${message.sender.firstName} ${message.sender.lastName}`
                            }
                          </p>
                          <p className="text-slate-600 text-sm truncate">{message.content}</p>
                          <p className="text-slate-500 text-xs mt-1">
                            {new Date(message.createdAt!).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <MessageCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500">No recent activities yet</p>
                      <p className="text-slate-400 text-sm">Start connecting with other learners and teachers!</p>
                    </div>
                  )}
                </div>

                {messages.length > 3 && (
                  <div className="text-center mt-4">
                    <Link href="/messages">
                      <Button variant="outline" size="sm" data-testid="button-view-all-activities">
                        View All Activities
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
