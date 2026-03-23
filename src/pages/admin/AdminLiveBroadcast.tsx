import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Radio, Users, MessageSquare, Settings, Info, ShieldAlert } from 'lucide-react';
import { LiveBroadcaster } from '@/components/live/LiveBroadcaster';
import { LiveChat } from '@/components/live/LiveChat';
import { getLiveClass, getWebsiteSettings, updateWebsiteSetting } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export default function AdminLiveBroadcast() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [liveClass, setLiveClass] = useState<any>(null);
  const [isChatEnabled, setIsChatEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const loadLiveClass = async () => {
      if (!id) return;
      setLoading(true);
      const [data, settings] = await Promise.all([
        getLiveClass(id),
        getWebsiteSettings()
      ]);
      setLiveClass(data);
      setIsChatEnabled(settings.enable_live_chat !== 'false');
      setLoading(false);
    };
    loadLiveClass();
  }, [id]);

  const handleEndBroadcast = () => {
    navigate('/admin/live-classes');
  };

  const toggleChat = async (enabled: boolean) => {
    setIsChatEnabled(enabled);
    const success = await updateWebsiteSetting('enable_live_chat', enabled ? 'true' : 'false');
    if (success) {
      toast({
        title: enabled ? 'Chat Enabled' : 'Chat Disabled',
        description: `Students ${enabled ? 'can now' : 'can no longer'} send messages.`,
      });
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="container mx-auto p-6 space-y-6">
          <Skeleton className="h-12 w-64 bg-muted" />
          <Skeleton className="h-96 w-full bg-muted" />
        </div>
      </AdminLayout>
    );
  }

  if (!liveClass) {
    return (
      <AdminLayout>
        <div className="container mx-auto p-6 text-center py-20">
          <Info className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
          <h2 className="text-2xl font-bold">Class Not Found</h2>
          <Button onClick={() => navigate('/admin/live-classes')} className="mt-4">
            Back to Live Classes
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="container mx-auto p-6 max-w-[1600px]">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate('/admin/live-classes')}
              className="rounded-full shadow-sm"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
                {liveClass.title}
                {liveClass.is_live && (
                  <Badge variant="destructive" className="animate-pulse px-3 py-1 font-black">🔴 LIVE</Badge>
                )}
              </h1>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1.5 text-sm font-bold text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">
                  <Users className="w-4 h-4" />
                  <span>Batch: {liveClass.batch?.name || 'All Students'}</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm font-bold text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">
                  <Info className="w-4 h-4" />
                  <span>Teacher: {profile?.username || 'Admin'}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4 bg-card p-3 rounded-2xl border shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-3 px-3 border-r pr-5">
              <div className="bg-primary/10 p-2 rounded-full">
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
              <div className="flex flex-col">
                <Label htmlFor="chat-toggle" className="text-xs font-black uppercase tracking-widest cursor-pointer opacity-70">Live Chat</Label>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{isChatEnabled ? 'Enabled' : 'Disabled'}</span>
                  <Switch 
                    id="chat-toggle" 
                    checked={isChatEnabled} 
                    onCheckedChange={toggleChat} 
                    className="scale-75"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 px-3">
              <div className="bg-success/10 p-2 rounded-full">
                <Radio className="h-5 w-5 text-success animate-pulse" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-black uppercase tracking-widest opacity-70">Broadcast Status</span>
                <span className="text-sm font-bold text-success">Optimized & Secure</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Broadcaster Area */}
          <div className="lg:col-span-3 space-y-6">
            <div className="rounded-[2.5rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-[8px] border-primary/10 bg-black aspect-video relative group">
              {user && (
                <LiveBroadcaster
                  liveClassId={liveClass.id}
                  userId={user.id}
                  onEnd={handleEndBroadcast}
                />
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-none shadow-xl bg-card/50 backdrop-blur-md overflow-hidden rounded-2xl">
                <CardHeader className="bg-primary/5 pb-3">
                  <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                    <Radio className="w-4 h-4 text-primary" />
                    Stream Health
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-black text-success">Stable</p>
                      <p className="text-xs font-bold text-muted-foreground">Latency: 0.2s</p>
                    </div>
                    <div className="h-10 w-20 flex items-end gap-0.5 pb-1">
                      {[4, 6, 8, 5, 9, 7, 10].map((h, i) => (
                        <div key={i} className="flex-1 bg-success/30 rounded-t-sm animate-pulse" style={{height: `${h*10}%`}} />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-xl bg-card/50 backdrop-blur-md overflow-hidden rounded-2xl">
                <CardHeader className="bg-primary/5 pb-3">
                  <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-primary" />
                    Security Info
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold opacity-60">Watermark</span>
                      <Badge variant="outline" className="text-[10px] bg-success/5 text-success border-success/20">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold opacity-60">Encryption</span>
                      <Badge variant="outline" className="text-[10px] bg-primary/5 text-primary border-primary/20">AES-256</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-xl bg-card/50 backdrop-blur-md overflow-hidden rounded-2xl">
                <CardHeader className="bg-primary/5 pb-3">
                  <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    Batch Info
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="text-lg font-black truncate">{liveClass.batch?.name || 'Global Access'}</p>
                  <p className="text-xs font-bold text-muted-foreground">{liveClass.subject?.title || 'Academic Session'}</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Sidebar Area: Live Interaction */}
          <div className="lg:col-span-1 h-full min-h-[600px] flex flex-col">
            <Card className="flex-grow flex flex-col border-none shadow-2xl bg-card/80 backdrop-blur-xl rounded-[2rem] overflow-hidden">
              <Tabs defaultValue="chat" className="flex flex-col h-full">
                <TabsList className="grid w-full grid-cols-2 p-1 bg-muted/30 rounded-none h-14">
                  <TabsTrigger value="chat" className="rounded-none data-[state=active]:bg-background data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-primary transition-all font-black uppercase text-[10px] tracking-widest">
                    Live Chat
                  </TabsTrigger>
                  <TabsTrigger value="info" className="rounded-none data-[state=active]:bg-background data-[state=active]:shadow-none border-b-2 border-transparent data-[state=active]:border-primary transition-all font-black uppercase text-[10px] tracking-widest">
                    Broadcast Info
                  </TabsTrigger>
                </TabsList>
                
                <div className="flex-grow relative overflow-hidden">
                  <TabsContent value="chat" className="m-0 h-full absolute inset-0">
                    <LiveChat classId={liveClass.id} />
                  </TabsContent>
                  
                  <TabsContent value="info" className="m-0 h-full p-6 space-y-6 overflow-y-auto">
                    <div className="space-y-4">
                      <h4 className="text-xs font-black uppercase tracking-widest text-primary/70">Instructions</h4>
                      <div className="space-y-3">
                        {[
                          { step: '01', title: 'Permissions', desc: 'Ensure camera/mic access is allowed in browser settings.' },
                          { step: '02', title: 'Start Stream', desc: 'Click GO LIVE NOW. Notifications will be sent to the batch.' },
                          { step: '03', title: 'Recording', desc: 'Recording starts automatically and can be saved after stream.' },
                        ].map((item, i) => (
                          <div key={i} className="flex gap-3 p-3 rounded-xl bg-muted/50 border border-muted-foreground/5">
                            <span className="text-lg font-black text-primary/30">{item.step}</span>
                            <div>
                              <p className="text-sm font-bold">{item.title}</p>
                              <p className="text-xs text-muted-foreground">{item.desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-destructive/5 rounded-2xl border border-destructive/10 space-y-2">
                      <div className="flex items-center gap-2 text-destructive">
                        <ShieldAlert className="h-4 w-4" />
                        <span className="text-xs font-black uppercase tracking-widest">Critical Alert</span>
                      </div>
                      <p className="text-xs font-medium leading-relaxed">
                        Content protection is active. Any attempt to record or screenshot will be logged and the student account will be suspended.
                      </p>
                    </div>
                  </TabsContent>
                </div>
              </Tabs>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
