import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Video, Eye, User, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Live = () => {
  const navigate = useNavigate();
  const [liveStreams, setLiveStreams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLiveStreams();

    // Subscribe to realtime updates
    const channel = supabase
      .channel("live-streams-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "live_streams",
        },
        () => {
          fetchLiveStreams();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchLiveStreams = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("live_streams")
      .select(`
        *,
        profiles (
          username,
          full_name,
          avatar_url
        )
      `)
      .eq("is_live", true)
      .order("started_at", { ascending: false });

    if (!error && data) {
      setLiveStreams(data);
    }
    setLoading(false);
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Live Streams</h1>
            <p className="text-muted-foreground">
              Watch live content from creators
            </p>
          </div>
          <Button 
            className="gap-2"
            onClick={() => navigate("/start-stream")}
            style={{ boxShadow: "var(--shadow-glow)" }}
          >
            <Video className="w-5 h-5" />
            Go Live
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-video bg-muted" />
                <CardContent className="p-4">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : liveStreams.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Video className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No Live Streams</h3>
              <p className="text-muted-foreground mb-4">
                Be the first to go live!
              </p>
              <Button onClick={() => navigate("/start-stream")} className="gap-2">
                <Video className="w-4 h-4" />
                Start Streaming
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveStreams.map((stream) => (
              <Card
                key={stream.id}
                className="cursor-pointer transition-all hover:shadow-lg group"
                onClick={() => navigate(`/stream/${stream.id}`)}
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <div className="relative aspect-video bg-muted overflow-hidden">
                  {stream.thumbnail_url ? (
                    <img
                      src={stream.thumbnail_url}
                      alt={stream.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
                      <Video className="w-16 h-16 text-primary" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3">
                    <Badge className="bg-destructive gap-1 animate-pulse">
                      <span className="w-2 h-2 bg-white rounded-full" />
                      LIVE
                    </Badge>
                  </div>
                  <div className="absolute top-3 right-3">
                    <Badge variant="secondary" className="gap-1">
                      <Eye className="w-3 h-3" />
                      {stream.viewer_count}
                    </Badge>
                  </div>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <Play className="w-12 h-12 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-2 line-clamp-1">
                    {stream.title}
                  </h3>
                  <div className="flex items-center gap-2">
                    <Avatar className="w-6 h-6">
                      <AvatarImage src={stream.profiles.avatar_url ?? undefined} />
                      <AvatarFallback>
                        <User className="w-3 h-3" />
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-muted-foreground">
                      {stream.profiles.username}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Live;