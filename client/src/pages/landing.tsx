import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Code, Search, Laptop, Cloud, Filter, Lock } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code className="h-6 w-6 text-primary" />
            <span className="text-xl font-semibold">DevBook</span>
          </div>
          <a href="/api/login">
            <Button data-testid="button-login">Sign In</Button>
          </a>
        </div>
      </header>

      <main>
        <section className="max-w-7xl mx-auto px-6 py-20 text-center">
          <h1 className="text-5xl font-semibold mb-6">
            Your Personal Code Command Reference
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Create, organize, and sync your code commands across all devices. 
            Never forget that perfect command again.
          </p>
          <div className="flex gap-4 justify-center">
            <a href="/api/login">
              <Button size="lg" data-testid="button-get-started">
                Get Started
              </Button>
            </a>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover-elevate">
              <CardHeader>
                <Code className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Rich Code Snippets</CardTitle>
                <CardDescription>
                  Store commands with syntax highlighting, usage examples, and version compatibility notes
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <Search className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Powerful Search</CardTitle>
                <CardDescription>
                  Find commands instantly with search and filtering by language, category, and tags
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <Filter className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Smart Organization</CardTitle>
                <CardDescription>
                  Categorize commands by language and custom categories for easy browsing
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <Cloud className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Cross-Device Sync</CardTitle>
                <CardDescription>
                  Access your commands from web and desktop clients with automatic synchronization
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <Laptop className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Desktop Client Ready</CardTitle>
                <CardDescription>
                  Authenticate programmatically from desktop apps using secure API tokens
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="hover-elevate">
              <CardHeader>
                <Lock className="h-8 w-8 text-primary mb-2" />
                <CardTitle className="text-lg">Private & Secure</CardTitle>
                <CardDescription>
                  Your commands are private to you with secure authentication and token management
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-16">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Ready to organize your code?</CardTitle>
              <CardDescription className="text-lg">
                Sign in to start building your personal code command library
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center pb-8">
              <a href="/api/login">
                <Button size="lg" data-testid="button-cta-signin">
                  Sign In to Get Started
                </Button>
              </a>
            </CardContent>
          </Card>
        </section>
      </main>

      <footer className="border-t border-border mt-20">
        <div className="max-w-7xl mx-auto px-6 py-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2025 DevBook. Your code command reference.</p>
        </div>
      </footer>
    </div>
  );
}
