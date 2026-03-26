import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { getLiveChatMessages, sendChatMessage, getWebsiteSettings } from '@/db/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Send, MessageSquareOff, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

interface LiveChatProps {
  classId: string;
}

export function LiveChat({ classId }: LiveChatProps) {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isChatEnabled, setIsChatEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initChat = async () => {
      setLoading(true);
      const [initialMessages, settings] = await Promise.all([
        getLiveChatMessages(classId),
        getWebsiteSettings()
      ]);
      
      setMessages(initialMessages);
      setIsChatEnabled(settings.enable_live_chat !== 'false');
      setLoading(false);
      
      // Subscribe to real-time messages
      const channel = supabase
        .channel(`live_chat_${classId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'live_chat',
            filter: `class_id=eq.${classId}`
          },
          async (payload) => {
            // Fetch profile for the new message
            const { data: profileData } = await supabase
              .from('profiles')
              .select('username, avatar_url')
              .eq('id', payload.new.user_id)
              .single();
            
            const fullMessage = {
              ...payload.new,
              profile: profileData
            };
            
            setMessages(prev => [...prev, fullMessage]);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    };

    initChat();
  }, [classId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !isChatEnabled || sending) return;

    setSending(true);
    const success = await sendChatMessage(classId, user.id, newMessage.trim());
    if (success) {
      setNewMessage('');
    }
    setSending(false);
  };

  if (loading) {
    return (
      <Card className="h-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col shadow-lg border-primary/20">
      <CardHeader className="py-3 border-b bg-primary/5">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <Badge variant={isChatEnabled ? "default" : "destructive"}>
            {isChatEnabled ? 'Live Chat' : 'Chat Disabled'}
          </Badge>
          {messages.length > 0 && (
            <span className="text-xs text-muted-foreground font-normal">
              ({messages.length} messages)
            </span>
          )}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-grow overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-2">
            <MessageSquareOff className="h-8 w-8 opacity-20" />
            <p className="text-sm">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex flex-col ${msg.user_id === user?.id ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold text-muted-foreground">
                  {msg.profile?.username || 'Student'}
                </span>
                <span className="text-[8px] text-muted-foreground">
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div 
                className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm ${
                  msg.user_id === user?.id 
                    ? 'bg-primary text-primary-foreground rounded-tr-none' 
                    : 'bg-muted text-foreground rounded-tl-none border border-border/50'
                }`}
              >
                {msg.message}
              </div>
            </div>
          ))
        )}
      </CardContent>

      <div className="p-3 border-t bg-background">
        {!isChatEnabled ? (
          <div className="flex items-center justify-center py-2 text-sm text-destructive font-medium gap-2">
            <MessageSquareOff className="h-4 w-4" />
            Chat is currently disabled by teacher
          </div>
        ) : (
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              placeholder="Ask a query..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              disabled={sending}
              className="bg-muted border-none focus-visible:ring-primary"
            />
            <Button type="submit" size="icon" disabled={sending || !newMessage.trim()}>
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </form>
        )}
      </div>
    </Card>
  );
}
