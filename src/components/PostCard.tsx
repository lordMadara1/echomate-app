import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { useNavigate } from "react-router-dom";

interface PostCardProps {
  post: {
    id: string;
    content: string;
    image_url: string | null;
    created_at: string;
    user_id: string;
    profiles: {
      username: string;
      full_name: string | null;
      avatar_url: string | null;
    };
  };
}

const PostCard = ({ post }: PostCardProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [commentCount, setCommentCount] = useState(0);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    fetchPostStats();
    getCurrentUser();
  }, [post.id]);

  const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUserId(user?.id ?? null);
  };

  const fetchPostStats = async () => {
    // Fetch like count
    const { count: likes } = await supabase
      .from("likes")
      .select("*", { count: "exact", head: true })
      .eq("post_id", post.id);
    
    setLikeCount(likes ?? 0);

    // Check if current user liked
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: userLike } = await supabase
        .from("likes")
        .select("id")
        .eq("post_id", post.id)
        .eq("user_id", user.id)
        .single();
      
      setLiked(!!userLike);
    }

    // Fetch comment count
    const { count: comments } = await supabase
      .from("comments")
      .select("*", { count: "exact", head: true })
      .eq("post_id", post.id);
    
    setCommentCount(comments ?? 0);
  };

  const handleLike = async () => {
    if (!currentUserId) {
      toast({
        title: "Please login",
        description: "You need to be logged in to like posts",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    try {
      if (liked) {
        await supabase
          .from("likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", currentUserId);
        
        setLiked(false);
        setLikeCount((prev) => prev - 1);
      } else {
        await supabase
          .from("likes")
          .insert({ post_id: post.id, user_id: currentUserId });
        
        setLiked(true);
        setLikeCount((prev) => prev + 1);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleComment = () => {
    if (!currentUserId) {
      toast({
        title: "Please login",
        description: "You need to be logged in to comment",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }
    navigate(`/post/${post.id}`);
  };

  return (
    <Card className="transition-all hover:shadow-md" style={{ boxShadow: "var(--shadow-card)" }}>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Avatar 
            className="cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => navigate(`/profile/${post.user_id}`)}
          >
            <AvatarImage src={post.profiles.avatar_url ?? undefined} />
            <AvatarFallback>
              <User className="w-4 h-4" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p 
              className="font-semibold cursor-pointer hover:underline"
              onClick={() => navigate(`/profile/${post.user_id}`)}
            >
              {post.profiles.full_name || post.profiles.username}
            </p>
            <p className="text-sm text-muted-foreground">
              @{post.profiles.username} • {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="whitespace-pre-wrap">{post.content}</p>
        {post.image_url && (
          <img
            src={post.image_url}
            alt="Post content"
            className="w-full rounded-lg object-cover max-h-96"
          />
        )}
      </CardContent>
      
      <CardFooter className="flex gap-4">
        <Button
          variant="ghost"
          size="sm"
          className="gap-2"
          onClick={handleLike}
        >
          <Heart className={`w-5 h-5 ${liked ? "fill-primary text-primary" : ""}`} />
          <span>{likeCount}</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          className="gap-2"
          onClick={handleComment}
        >
          <MessageCircle className="w-5 h-5" />
          <span>{commentCount}</span>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default PostCard;