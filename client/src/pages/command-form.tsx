import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRoute, Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft } from "lucide-react";
import { insertCommandSchema, type Command, type InsertCommand } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function CommandForm() {
  const [, params] = useRoute("/commands/:id/edit");
  const isEditMode = !!params?.id;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [tagInput, setTagInput] = useState("");

  const { data: command, isLoading } = useQuery<Command>({
    queryKey: ["/api/commands", params?.id],
    enabled: isEditMode,
  });

  const form = useForm<InsertCommand>({
    resolver: zodResolver(insertCommandSchema),
    defaultValues: {
      title: "",
      description: "",
      code: "",
      language: "",
      category: "",
      tags: [],
      usageExample: "",
      versionCompatibility: "",
      isFavorite: false,
    },
  });

  // Update form when command data loads
  if (command && !form.formState.isDirty) {
    form.reset({
      title: command.title,
      description: command.description || "",
      code: command.code,
      language: command.language,
      category: command.category,
      tags: command.tags,
      usageExample: command.usageExample || "",
      versionCompatibility: command.versionCompatibility || "",
      isFavorite: command.isFavorite,
    });
  }

  const createMutation = useMutation({
    mutationFn: async (data: InsertCommand) => {
      await apiRequest("POST", "/api/commands", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commands"] });
      toast({
        title: "Command created",
        description: "Your command has been saved successfully",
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
        description: "Failed to create command",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: InsertCommand) => {
      await apiRequest("PATCH", `/api/commands/${params?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commands"] });
      queryClient.invalidateQueries({ queryKey: ["/api/commands", params?.id] });
      toast({
        title: "Command updated",
        description: "Your changes have been saved successfully",
      });
      setLocation(`/commands/${params?.id}`);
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
        description: "Failed to update command",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertCommand) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !form.getValues("tags").includes(tag)) {
      form.setValue("tags", [...form.getValues("tags"), tag]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    form.setValue(
      "tags",
      form.getValues("tags").filter((t) => t !== tagToRemove)
    );
  };

  if (isEditMode && isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-32" />
        <Card className="p-6">
          <Skeleton className="h-96 w-full" />
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <Link href={isEditMode ? `/commands/${params?.id}` : "/commands"}>
          <Button variant="ghost" size="sm" data-testid="button-back">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-semibold mb-2">
          {isEditMode ? "Edit Command" : "New Command"}
        </h1>
        <p className="text-muted-foreground">
          {isEditMode
            ? "Update your command details"
            : "Add a new command to your library"}
        </p>
      </div>

      <Card className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., List all files recursively"
                      {...field}
                      data-testid="input-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Brief description of what this command does"
                      {...field}
                      data-testid="input-description"
                    />
                  </FormControl>
                  <FormDescription>
                    Optional but helpful for understanding the command's purpose
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Code *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="ls -la"
                      className="font-mono"
                      rows={8}
                      {...field}
                      data-testid="input-code"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="language"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Language *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Bash, Python, JavaScript"
                        {...field}
                        data-testid="input-language"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., File System, Git, Docker"
                        {...field}
                        data-testid="input-category"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="tags"
              render={() => (
                <FormItem>
                  <FormLabel>Tags</FormLabel>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a tag"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      data-testid="input-tag"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAddTag}
                      data-testid="button-add-tag"
                    >
                      Add
                    </Button>
                  </div>
                  {form.getValues("tags").length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {form.getValues("tags").map((tag) => (
                        <Badge key={tag} variant="secondary" data-testid={`badge-tag-${tag}`}>
                          {tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            className="ml-2 hover:text-destructive"
                            data-testid={`button-remove-tag-${tag}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                  <FormDescription>
                    Press Enter or click Add to add tags for better organization
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="usageExample"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Usage Example</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Example of how to use this command with actual values"
                      className="font-mono"
                      rows={4}
                      {...field}
                      data-testid="input-usage-example"
                    />
                  </FormControl>
                  <FormDescription>
                    Optional: Show a practical example with real values
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="versionCompatibility"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Version Compatibility</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Node.js 16+, Python 3.8+"
                      {...field}
                      data-testid="input-version"
                    />
                  </FormControl>
                  <FormDescription>
                    Optional: Specify version requirements if applicable
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isFavorite"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="checkbox-favorite"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Mark as favorite</FormLabel>
                    <FormDescription>
                      Add this command to your favorites for quick access
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-submit"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Saving..."
                  : isEditMode
                  ? "Update Command"
                  : "Create Command"}
              </Button>
              <Link href={isEditMode ? `/commands/${params?.id}` : "/commands"}>
                <Button type="button" variant="outline" data-testid="button-cancel">
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </Form>
      </Card>
    </div>
  );
}
