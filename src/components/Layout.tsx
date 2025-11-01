import { useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Home, Video, User, LogOut, PlusCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { User as SupabaseUser } from "@supabase/supabase-js";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [user, setUser] = useState<SupabaseUser | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logged out",
      description: "See you soon!",
    });
    navigate("/auth");
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/feed" className="flex items-center gap-2 font-bold text-xl">
            <Video className="w-6 h-6 text-primary" />
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Echomate
            </span>
          </Link>

          <nav className="flex items-center gap-2">
            <Button
              variant={isActive("/feed") ? "default" : "ghost"}
              size="sm"
              onClick={() => navigate("/feed")}
              className="gap-2"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Feed</span>
            </Button>
            
            <Button
              variant={isActive("/live") ? "default" : "ghost"}
              size="sm"
              onClick={() => navigate("/live")}
              className="gap-2"
            >
              <Video className="w-4 h-4" />
              <span className="hidden sm:inline">Live</span>
            </Button>
            
            {user ? (
              <>
                <Button
                  variant={isActive(`/profile/${user.id}`) ? "default" : "ghost"}
                  size="sm"
                  onClick={() => navigate(`/profile/${user.id}`)}
                  className="gap-2"
                >
                  <User className="w-4 h-4" />
                  <span className="hidden sm:inline">Profile</span>
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </>
            ) : (
              <Button
                variant="default"
                size="sm"
                onClick={() => navigate("/auth")}
                className="gap-2"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Login</span>
              </Button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>

      {/* Floating Action Button for New Post - Only show when logged in */}
      {user && (
        <Button
          size="lg"
          className="fixed bottom-6 right-6 rounded-full shadow-lg hover:shadow-xl transition-all gap-2"
          onClick={() => navigate("/create-post")}
          style={{ boxShadow: "var(--shadow-glow)" }}
        >
          <PlusCircle className="w-5 h-5" />
          <span className="hidden sm:inline">New Post</span>
        </Button>
      )}
    </div>
  );
};

export default Layout;