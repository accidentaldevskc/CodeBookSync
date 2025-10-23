import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash, Copy, Key, AlertCircle } from "lucide-react";
import type { ApiToken } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Tokens() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newTokenName, setNewTokenName] = useState("");
  const [generatedToken, setGeneratedToken] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: tokens, isLoading } = useQuery<ApiToken[]>({
    queryKey: ["/api/tokens"],
  });

  const createMutation = useMutation({
    mutationFn: async (name: string) => {
      const response = await apiRequest("POST", "/api/tokens", { name });
      return response;
    },
    onSuccess: (data: { token: string }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/tokens"] });
      setGeneratedToken(data.token);
      setNewTokenName("");
      toast({
        title: "API Token created",
        description: "Make sure to copy your token - you won't be able to see it again",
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
        description: "Failed to create API token",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/tokens/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tokens"] });
      toast({
        title: "Token deleted",
        description: "The API token has been revoked",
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
        description: "Failed to delete token",
        variant: "destructive",
      });
    },
  });

  const handleCreateToken = () => {
    if (newTokenName.trim()) {
      createMutation.mutate(newTokenName.trim());
    }
  };

  const handleCopyToken = (token: string) => {
    navigator.clipboard.writeText(token);
    toast({
      title: "Copied!",
      description: "Token copied to clipboard",
    });
  };

  const handleCloseGeneratedToken = () => {
    setGeneratedToken(null);
    setIsCreateDialogOpen(false);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">API Tokens</h1>
          <p className="text-muted-foreground">
            Manage API tokens for desktop client authentication
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-token">
              <Plus className="h-4 w-4 mr-2" />
              Create Token
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create API Token</DialogTitle>
              <DialogDescription>
                Generate a new token for authenticating your desktop client
              </DialogDescription>
            </DialogHeader>
            {generatedToken ? (
              <div className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Save this token!</AlertTitle>
                  <AlertDescription>
                    You won't be able to see this token again. Copy it now and store it securely.
                  </AlertDescription>
                </Alert>
                <div className="space-y-2">
                  <Label>Your new API token</Label>
                  <div className="flex gap-2">
                    <Input
                      value={generatedToken}
                      readOnly
                      className="font-mono text-sm"
                      data-testid="input-generated-token"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleCopyToken(generatedToken)}
                      data-testid="button-copy-generated-token"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="token-name">Token Name</Label>
                  <Input
                    id="token-name"
                    placeholder="e.g., My Desktop App"
                    value={newTokenName}
                    onChange={(e) => setNewTokenName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleCreateToken();
                      }
                    }}
                    data-testid="input-token-name"
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              {generatedToken ? (
                <Button onClick={handleCloseGeneratedToken} data-testid="button-close-dialog">
                  Done
                </Button>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                    data-testid="button-cancel-create"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateToken}
                    disabled={!newTokenName.trim() || createMutation.isPending}
                    data-testid="button-confirm-create"
                  >
                    {createMutation.isPending ? "Creating..." : "Create Token"}
                  </Button>
                </>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>How to use API tokens</CardTitle>
          <CardDescription>
            Use these tokens to authenticate from desktop clients without opening a browser
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>1. Create a new API token using the button above</p>
          <p>2. Copy the generated token (you'll only see it once)</p>
          <p>3. In your desktop client, use this token in the Authorization header:</p>
          <div className="bg-muted rounded-md p-4 font-mono text-xs overflow-x-auto mt-2">
            <code>Authorization: Bearer YOUR_TOKEN_HERE</code>
          </div>
          <p className="pt-2">4. Make requests to the API endpoints at <code className="bg-muted px-1 py-0.5 rounded">/api/commands</code></p>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Your Tokens</h2>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="p-4">
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-32" />
              </Card>
            ))}
          </div>
        ) : tokens?.length === 0 ? (
          <Card className="p-12 text-center">
            <Key className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
            <h3 className="text-lg font-medium mb-2">No API tokens</h3>
            <p className="text-muted-foreground mb-6">
              Create your first token to authenticate your desktop client
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-first-token">
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Token
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {tokens?.map((token) => (
              <Card key={token.id} className="p-6" data-testid={`card-token-${token.id}`}>
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <Key className="h-4 w-4 text-muted-foreground" />
                      <h3 className="font-medium" data-testid={`text-token-name-${token.id}`}>{token.name}</h3>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>Created: {new Date(token.createdAt!).toLocaleString()}</p>
                      {token.lastUsedAt && (
                        <p>Last used: {new Date(token.lastUsedAt).toLocaleString()}</p>
                      )}
                      {!token.lastUsedAt && <p>Never used</p>}
                    </div>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        size="sm"
                        data-testid={`button-delete-token-${token.id}`}
                      >
                        <Trash className="h-4 w-4 mr-2" />
                        Revoke
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Revoke API Token</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to revoke "{token.name}"? Applications using
                          this token will no longer be able to authenticate.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel data-testid="button-cancel-delete-token">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteMutation.mutate(token.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          data-testid="button-confirm-delete-token"
                        >
                          Revoke Token
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
