import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Code, Copy, Star, X } from "lucide-react";
import { Link } from "wouter";
import type { Command } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function CommandsList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { toast } = useToast();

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

  const filteredCommands = commands?.filter((command) => {
    const matchesSearch =
      !searchQuery ||
      command.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      command.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      command.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      command.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesLanguage = selectedLanguage === "all" || command.language === selectedLanguage;
    const matchesCategory = selectedCategory === "all" || command.category === selectedCategory;

    return matchesSearch && matchesLanguage && matchesCategory;
  });

  const handleCopyCode = (code: string, title: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: "Copied!",
      description: `"${title}" copied to clipboard`,
    });
  };

  const activeFiltersCount = [
    selectedLanguage !== "all",
    selectedCategory !== "all",
    searchQuery !== "",
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedLanguage("all");
    setSelectedCategory("all");
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-semibold mb-2">All Commands</h1>
          <p className="text-muted-foreground">
            {isLoading ? (
              <Skeleton className="h-4 w-32" />
            ) : (
              `${filteredCommands?.length || 0} of ${commands?.length || 0} commands`
            )}
          </p>
        </div>
        <Link href="/commands/new">
          <Button data-testid="button-new-command">
            <Plus className="h-4 w-4 mr-2" />
            New Command
          </Button>
        </Link>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search commands, languages, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>

        <div className="flex gap-4 flex-wrap items-center">
          <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
            <SelectTrigger className="w-[200px]" data-testid="select-language">
              <SelectValue placeholder="All Languages" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Languages</SelectItem>
              {stats?.languages.map((lang) => (
                <SelectItem key={lang.language} value={lang.language}>
                  {lang.language} ({lang.count})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[200px]" data-testid="select-category">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {stats?.categories.map((cat) => (
                <SelectItem key={cat.category} value={cat.category}>
                  {cat.category} ({cat.count})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {activeFiltersCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              data-testid="button-clear-filters"
            >
              <X className="h-4 w-4 mr-2" />
              Clear Filters ({activeFiltersCount})
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="p-6">
              <Skeleton className="h-4 w-3/4 mb-4" />
              <Skeleton className="h-20 mb-4" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-20" />
              </div>
            </Card>
          ))
        ) : filteredCommands?.length === 0 ? (
          <div className="col-span-full text-center py-16">
            <Code className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-20" />
            <h3 className="text-lg font-medium mb-2">No commands found</h3>
            <p className="text-muted-foreground mb-6">
              {commands?.length === 0
                ? "Create your first command to get started"
                : "Try adjusting your search or filters"}
            </p>
            {commands?.length === 0 && (
              <Link href="/commands/new">
                <Button data-testid="button-create-first">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Command
                </Button>
              </Link>
            )}
          </div>
        ) : (
          filteredCommands?.map((command) => (
            <Card key={command.id} className="p-6 hover-elevate" data-testid={`card-command-${command.id}`}>
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/commands/${command.id}`}>
                    <h3 className="font-medium hover:text-primary cursor-pointer line-clamp-2">
                      {command.title}
                    </h3>
                  </Link>
                  {command.isFavorite && (
                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 shrink-0" />
                  )}
                </div>

                <div className="bg-muted rounded-md p-4 font-mono text-sm overflow-x-auto max-h-24 overflow-y-hidden">
                  <code className="line-clamp-3">{command.code}</code>
                </div>

                {command.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {command.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {command.language}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {command.category}
                  </Badge>
                  {command.tags.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {command.tags.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{command.tags.length - 2}
                    </Badge>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <Link href={`/commands/${command.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full" data-testid={`button-view-${command.id}`}>
                      View Details
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyCode(command.code, command.title);
                    }}
                    data-testid={`button-copy-${command.id}`}
                    className="shrink-0"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
