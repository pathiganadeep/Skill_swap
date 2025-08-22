import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Skill, User } from "@shared/schema";
import Navbar from "@/components/navbar";
import HeroSection from "@/components/hero-section";
import SkillCard from "@/components/skill-card";
import TeacherCard from "@/components/teacher-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Star, Users, Lightbulb, MapPin } from "lucide-react";

export default function HomePage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: popularSkills = [] } = useQuery<Skill[]>({
    queryKey: ["/api/skills/popular"],
  });

  // Featured teachers with mock data structure
  const featuredTeachers = [
    {
      id: "1",
      firstName: "Alex",
      lastName: "Chen",
      bio: "5+ years experience building scalable web applications. Passionate about teaching modern JavaScript frameworks.",
      location: "San Francisco, CA",
      profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
      skills: ["React", "Node.js", "MongoDB"],
      averageRating: 4.9,
      reviewCount: 127
    },
    {
      id: "2", 
      firstName: "Sarah",
      lastName: "Johnson",
      bio: "8+ years creating user-centered designs for startups and Fortune 500 companies. Love mentoring new designers.",
      location: "New York, NY",
      profileImage: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
      skills: ["Figma", "Adobe XD", "Prototyping"],
      averageRating: 4.8,
      reviewCount: 89
    },
    {
      id: "3",
      firstName: "Michael", 
      lastName: "Rodriguez",
      bio: "PhD in Statistics with 7+ years in industry. Specializes in making complex concepts accessible to beginners.",
      location: "Austin, TX",
      profileImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      skills: ["Python", "Machine Learning", "Pandas"],
      averageRating: 4.9,
      reviewCount: 156
    }
  ];

  const handleGetStarted = () => {
    if (user) {
      setLocation("/dashboard");
    } else {
      setLocation("/auth");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      {/* Hero Section */}
      <HeroSection onGetStarted={handleGetStarted} />

      {/* Popular Skills Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Popular Skills</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Discover trending skills and connect with expert teachers in your area of interest
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {popularSkills.length > 0 ? (
              popularSkills.slice(0, 4).map((skill) => (
                <SkillCard key={skill.id} skill={skill} />
              ))
            ) : (
              // Show placeholder cards when no skills are loaded
              Array.from({ length: 4 }).map((_, index) => (
                <Card key={index} className="bg-slate-50 hover:bg-white hover:shadow-lg transition-all duration-200 cursor-pointer border border-transparent hover:border-slate-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <div className="w-6 h-6 bg-white/30 rounded animate-pulse" />
                      </div>
                      <span className="bg-secondary text-white text-xs px-2 py-1 rounded-full font-medium">
                        Popular
                      </span>
                    </div>
                    <div className="h-6 bg-slate-200 rounded mb-2 animate-pulse" />
                    <div className="h-4 bg-slate-200 rounded mb-4 animate-pulse" />
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <div className="flex text-accent text-sm">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                        <span className="text-slate-600 text-sm ml-2">...</span>
                      </div>
                      <span className="text-primary font-semibold">Loading...</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
          
          <div className="text-center mt-12">
            <Link href="/browse">
              <Button variant="outline" size="lg" data-testid="button-browse-all-skills">
                Browse All Skills
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Teachers Section */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Meet Our Expert Teachers</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Learn from experienced professionals who are passionate about sharing their knowledge
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredTeachers.map((teacher) => (
              <TeacherCard key={teacher.id} teacher={teacher} />
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link href="/browse">
              <Button variant="outline" size="lg" data-testid="button-view-all-teachers">
                View All Teachers
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="text-primary text-xl" />
              </div>
              <h3 className="font-semibold text-lg mb-2">10K+ Active Users</h3>
              <p className="text-slate-600">Join our growing community of learners and teachers</p>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Lightbulb className="text-secondary text-xl" />
              </div>
              <h3 className="font-semibold text-lg mb-2">500+ Skills</h3>
              <p className="text-slate-600">From coding to cooking, find any skill you want to learn</p>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Star className="text-accent text-xl" />
              </div>
              <h3 className="font-semibold text-lg mb-2">4.9 Rating</h3>
              <p className="text-slate-600">Highly rated by our community members</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">SS</span>
                </div>
                <span className="text-xl font-bold">SkillSwap</span>
              </div>
              <p className="text-slate-300 mb-4">
                Connect, learn, and teach in our vibrant community of skill sharers.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-lg mb-4">Platform</h4>
              <ul className="space-y-2 text-slate-300">
                <li><Link href="/browse" className="hover:text-white transition-colors">Browse Skills</Link></li>
                <li><Link href="/browse" className="hover:text-white transition-colors">Find Teachers</Link></li>
                <li><Link href="/auth" className="hover:text-white transition-colors">Become a Teacher</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-lg mb-4">Community</h4>
              <ul className="space-y-2 text-slate-300">
                <li><a href="#" className="hover:text-white transition-colors">Success Stories</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Community Guidelines</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Events</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-lg mb-4">Support</h4>
              <ul className="space-y-2 text-slate-300">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-slate-700 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-slate-400 text-sm">&copy; 2024 SkillSwap. All rights reserved.</p>
            <p className="text-slate-400 text-sm mt-2 md:mt-0">Made with ❤️ for the learning community</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
