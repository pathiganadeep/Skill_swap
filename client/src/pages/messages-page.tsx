import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Message, User } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Send, Search, MessageCircle } from "lucide-react";

type MessageWithUsers = Message & { sender: User; receiver: User };

export default function MessagesPage() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: messages = [] } = useQuery<MessageWithUsers[]>({
    queryKey: ["/api/messages"],
    enabled: !!currentUser,
  });

  const { data: conversation = [] } = useQuery<MessageWithUsers[]>({
    queryKey: ["/api/messages/conversation", selectedUserId],
    enabled: !!selectedUserId,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({ receiverId, content }: { receiverId: string; content: string }) => {
      const res = await apiRequest("POST", "/api/messages", {
        receiverId,
        content,
      });
      return await res.json();
    },
    onSuccess: () => {
      setNewMessage("");
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/conversation", selectedUserId] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (!currentUser) return null;

  // Group messages by conversation partner
  const conversations = new Map<string, {
    user: User;
    lastMessage: MessageWithUsers;
    unreadCount: number;
  }>();

  messages.forEach((message) => {
    const partnerId = message.senderId === currentUser.id ? message.receiverId : message.senderId;
    const partner = message.senderId === currentUser.id ? message.receiver : message.sender;
    
    const existing = conversations.get(partnerId);
    if (!existing || new Date(message.createdAt!) > new Date(existing.lastMessage.createdAt!)) {
      const unreadCount = messages.filter(m => 
        m.senderId === partnerId && 
        m.receiverId === currentUser.id && 
        !m.isRead
      ).length;
      
      conversations.set(partnerId, {
        user: partner,
        lastMessage: message,
        unreadCount
      });
    }
  });

  const conversationList = Array.from(conversations.values()).sort((a, b) => 
    new Date(b.lastMessage.createdAt!).getTime() - new Date(a.lastMessage.createdAt!).getTime()
  );

  const filteredConversations = conversationList.filter(conv =>
    conv.user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedConversation = selectedUserId ? conversations.get(selectedUserId) : null;

  const handleSendMessage = () => {
    if (newMessage.trim() && selectedUserId) {
      sendMessageMutation.mutate({
        receiverId: selectedUserId,
        content: newMessage.trim(),
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-4" data-testid="text-messages-title">
            Messages
          </h1>
          <p className="text-slate-600">Stay connected with your learning community</p>
        </div>

        <Card className="h-96 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 h-full">
            {/* Conversations List */}
            <div className="md:col-span-1 border-r border-slate-200 bg-slate-50">
              <CardHeader className="border-b border-slate-200">
                <CardTitle className="text-lg">Conversations</CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <Input
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 text-sm"
                    data-testid="input-search-conversations"
                  />
                </div>
              </CardHeader>
              
              <div className="overflow-y-auto h-full">
                {filteredConversations.length > 0 ? (
                  filteredConversations.map((conv) => (
                    <div
                      key={conv.user.id}
                      className={`p-3 hover:bg-slate-100 cursor-pointer border-l-2 transition-colors ${
                        selectedUserId === conv.user.id
                          ? 'border-primary bg-white'
                          : 'border-transparent'
                      }`}
                      onClick={() => setSelectedUserId(conv.user.id)}
                      data-testid={`conversation-${conv.user.id}`}
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={conv.user.profileImage || ""} />
                          <AvatarFallback className="text-sm">
                            {conv.user.firstName[0]}{conv.user.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate" data-testid={`text-user-${conv.user.id}`}>
                            {conv.user.firstName} {conv.user.lastName}
                          </p>
                          <p className="text-slate-600 text-xs truncate">
                            {conv.lastMessage.content}
                          </p>
                        </div>
                        <div className="text-xs text-slate-500 flex flex-col items-end gap-1">
                          <span>
                            {new Date(conv.lastMessage.createdAt!).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                          {conv.unreadCount > 0 && (
                            <span className="bg-primary text-white text-xs px-2 py-1 rounded-full" data-testid={`unread-count-${conv.user.id}`}>
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center">
                    <MessageCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500 text-sm">
                      {searchQuery ? "No conversations found" : "No conversations yet"}
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Chat Area */}
            <div className="md:col-span-2 flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Chat Header */}
                  <CardHeader className="border-b border-slate-200 bg-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={selectedConversation.user.profileImage || ""} />
                          <AvatarFallback>
                            {selectedConversation.user.firstName[0]}{selectedConversation.user.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold" data-testid="text-chat-partner">
                            {selectedConversation.user.firstName} {selectedConversation.user.lastName}
                          </p>
                          <p className="text-sm text-slate-500">@{selectedConversation.user.username}</p>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  
                  {/* Messages */}
                  <div className="flex-1 p-4 space-y-4 overflow-y-auto bg-slate-25">
                    {conversation.length > 0 ? (
                      conversation.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${message.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                              message.senderId === currentUser.id
                                ? 'bg-primary text-white'
                                : 'bg-white shadow-sm'
                            }`}
                            data-testid={`message-${message.id}`}
                          >
                            <p className="text-sm">{message.content}</p>
                            <p className={`text-xs mt-1 ${
                              message.senderId === currentUser.id ? 'text-blue-200' : 'text-slate-500'
                            }`}>
                              {new Date(message.createdAt!).toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <MessageCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                        <p className="text-slate-500">No messages yet. Start the conversation!</p>
                      </div>
                    )}
                  </div>
                  
                  {/* Message Input */}
                  <div className="p-4 border-t border-slate-200 bg-white">
                    <div className="flex items-center space-x-2">
                      <Input
                        placeholder="Type your message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        className="flex-1"
                        data-testid="input-new-message"
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim() || sendMessageMutation.isPending}
                        size="sm"
                        data-testid="button-send"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center bg-slate-25">
                  <div className="text-center">
                    <MessageCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">Select a conversation</h3>
                    <p className="text-slate-600">Choose a conversation from the list to start messaging</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
