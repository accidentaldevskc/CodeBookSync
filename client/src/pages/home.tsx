import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Code, Plus, Search, Star } from "lucide-react";
import { Link } from "wouter";
import type { Command } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();

  const adminMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/admin/make-me-admin");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Admin enabled", description: "You now have admin privileges." });
    },
  });

  const { data: commands, isLoading } = useQuery<Command[]>({
    queryKey: ["/api/commands"],
  });

  const { data: stats } = useQuery<{
    total: number;
    languages: { language: string; count: number }[];
    categories: { category: string; count: number }[];
  }>({
    queryKey: ["/api/commands/stats"],
  });

  const recentCommands = commands?.slice(0, 5) || [];
  const favoriteCommands = commands?.filter(c => c.isFavorite).slice(0, 5) || [];

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Welcome to your code command library</p>
        </div>
        {user?.role === 'admin' ? (
          <div className="bg-primary/10 text-primary px-4 py-2 rounded-md border border-primary/20">
            <p className="text-sm font-medium">Admin View: No processing fees active</p>
          </div>
        ) : (
          <Button onClick={() => adminMutation.mutate()} disabled={adminMutation.isPending} data-testid="button-enable-admin">
            {adminMutation.isPending ? "Enabling..." : "Enable Admin Mode"}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commands</CardTitle>
            <Code className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-total-commands">
              {isLoading ? <Skeleton className="h-8 w-16" /> : stats?.total || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Languages</CardTitle>
            <Search className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-languages-count">
              {isLoading ? <Skeleton className="h-8 w-16" /> : stats?.languages.length || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categories</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold" data-testid="text-categories-count">
              {isLoading ? <Skeleton className="h-8 w-16" /> : stats?.categories.length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Recent Commands</CardTitle>
              <CardDescription>Your latest code snippets</CardDescription>
            </div>
            <Link href="/commands">
              <Button variant="outline" size="sm" data-testid="button-view-all-recent">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))
            ) : recentCommands.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Code className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p className="mb-4">No commands yet</p>
                <Link href="/commands/new">
                  <Button size="sm" data-testid="button-create-first-command">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Command
                  </Button>
                </Link>
              </div>
            ) : (
              recentCommands.map((command) => (
                <Link key={command.id} href={`/commands/${command.id}`}>
                  <div className="p-4 border border-border rounded-lg hover-elevate active-elevate-2 cursor-pointer" data-testid={`card-command-${command.id}`}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-medium">{command.title}</h3>
                      <Badge variant="secondary" className="text-xs shrink-0">{command.language}</Badge>
                    </div>
                    {command.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{command.description}</p>
                    )}
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Favorites</CardTitle>
              <CardDescription>Your starred commands</CardDescription>
            </div>
            <Link href="/commands?filter=favorites">
              <Button variant="outline" size="sm" data-testid="button-view-all-favorites">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))
            ) : favoriteCommands.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Star className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>No favorite commands yet</p>
                <p className="text-sm mt-2">Star commands to see them here</p>
              </div>
            ) : (
              favoriteCommands.map((command) => (
                <Link key={command.id} href={`/commands/${command.id}`}>
                  <div className="p-4 border border-border rounded-lg hover-elevate active-elevate-2 cursor-pointer" data-testid={`card-favorite-${command.id}`}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-medium">{command.title}</h3>
                      <Badge variant="secondary" className="text-xs shrink-0">{command.language}</Badge>
                    </div>
                    {command.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{command.description}</p>
                    )}
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Get started with your command library</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <Link href="/commands/new">
            <Button data-testid="button-quick-new-command">
              <Plus className="h-4 w-4 mr-2" />
              New Command
            </Button>
          </Link>
          <Link href="/commands">
            <Button variant="outline" data-testid="button-quick-browse">
              <Search className="h-4 w-4 mr-2" />
              Browse All Commands
            </Button>
          </Link>
          <Link href="/tokens">
            <Button variant="outline" data-testid="button-quick-api-tokens">
              <Code className="h-4 w-4 mr-2" />
              Manage API Tokens
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
