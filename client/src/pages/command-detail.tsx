import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link, useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Trash, Copy, Star } from "lucide-react";
import type { Command } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function CommandDetail() {
  const [, params] = useRoute("/commands/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: command, isLoading } = useQuery<Command>({
    queryKey: ["/api/commands", params?.id],
    enabled: !!params?.id,
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/commands/${params?.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commands"] });
      toast({
        title: "Command deleted",
        description: "The command has been removed from your library",
      });
      setLocation("/commands");
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete command",
        variant: "destructive",
      });
    },
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `/api/commands/${params?.id}`, {
        isFavorite: !command?.isFavorite,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commands"] });
      queryClient.invalidateQueries({ queryKey: ["/api/commands", params?.id] });
      toast({
        title: command?.isFavorite ? "Removed from favorites" : "Added to favorites",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update favorite status",
        variant: "destructive",
      });
    },
  });

  const handleCopyCode = () => {
    if (command) {
      navigator.clipboard.writeText(command.code);
      toast({
        title: "Copied!",
        description: "Code copied to clipboard",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-32" />
        <Card className="p-6 space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-20 w-full" />
        </Card>
      </div>
    );
  }

  if (!command) {
    return (
      <div className="p-6">
        <div className="text-center py-16">
          <h2 className="text-2xl font-semibold mb-2">Command not found</h2>
          <p className="text-muted-foreground mb-6">
            This command doesn't exist or has been deleted
          </p>
          <Link href="/commands">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Commands
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Link href="/commands">
          <Button variant="ghost" size="sm" data-testid="button-back">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Commands
          </Button>
        </Link>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => toggleFavoriteMutation.mutate()}
            disabled={toggleFavoriteMutation.isPending}
            data-testid="button-toggle-favorite"
          >
            <Star
              className={`h-5 w-5 ${
                command.isFavorite ? "text-yellow-500 fill-yellow-500" : ""
              }`}
            />
          </Button>
          <Button
            variant="outline"
            onClick={handleCopyCode}
            data-testid="button-copy-code"
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy Code
          </Button>
          <Link href={`/commands/${command.id}/edit`}>
            <Button variant="outline" data-testid="button-edit">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </Link>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" data-testid="button-delete">
                <Trash className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Command</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{command.title}"? This action
                  cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteMutation.mutate()}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-testid="button-confirm-delete"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <Card className="p-8">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-semibold mb-4" data-testid="text-command-title">
              {command.title}
            </h1>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" data-testid="badge-language">{command.language}</Badge>
              <Badge variant="outline" data-testid="badge-category">{command.category}</Badge>
              {command.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="text-xs" data-testid={`badge-tag-${tag}`}>
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {command.description && (
            <div>
              <h2 className="text-sm font-medium text-muted-foreground mb-2">Description</h2>
              <p className="text-base" data-testid="text-description">{command.description}</p>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-medium text-muted-foreground">Code</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyCode}
                data-testid="button-copy-code-snippet"
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
            </div>
            <div className="bg-muted rounded-lg p-6 font-mono text-sm overflow-x-auto">
              <pre data-testid="code-snippet">{command.code}</pre>
            </div>
          </div>

          {command.usageExample && (
            <div>
              <h2 className="text-sm font-medium text-muted-foreground mb-2">Usage Example</h2>
              <div className="bg-muted rounded-lg p-6 font-mono text-sm overflow-x-auto">
                <pre data-testid="usage-example">{command.usageExample}</pre>
              </div>
            </div>
          )}

          {command.versionCompatibility && (
            <div>
              <h2 className="text-sm font-medium text-muted-foreground mb-2">
                Version Compatibility
              </h2>
              <p className="text-base" data-testid="text-version">{command.versionCompatibility}</p>
            </div>
          )}

          <div className="pt-4 border-t border-border text-xs text-muted-foreground">
            <p>Created: {new Date(command.createdAt!).toLocaleDateString()}</p>
            {command.updatedAt && command.updatedAt !== command.createdAt && (
              <p>Updated: {new Date(command.updatedAt).toLocaleDateString()}</p>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
