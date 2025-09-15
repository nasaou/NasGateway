import { useState } from "react";
import {
  Search,
  Shield,
  Zap,
  Globe,
  BarChart3,
  Clock,
  Lock,
  Code,
  Rocket,
  Star,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Heart,
  RefreshCw,
  Play,
  BookOpen,
  Settings,
  Key,
  AlertTriangle,
  Database,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const features = [
  {
    id: "endpoints",
    icon: Globe,
    title: "Endpoint Management",
    description:
      "Create and manage API endpoints with full control over routing and configuration",
    benefits: [
      "Visual endpoint creation",
      "Dynamic routing configuration",
      "HTTP method support",
      "Request/response transformation",
    ],
    category: "Core Features",
  },
  {
    id: "authentication",
    icon: Shield,
    title: "Built-in Authentication",
    description:
      "Integrated API key generation and JWT authentication that work seamlessly together",
    benefits: [
      "Auto API key generation",
      "JWT token validation",
      "Combined auth modes",
      "Secure token storage",
    ],
    category: "Security",
  },
  {
    id: "logging",
    icon: BarChart3,
    title: "Live Request Logs",
    description:
      "Real-time logging system to monitor all API traffic and debug issues instantly",
    benefits: [
      "Real-time request monitoring",
      "Detailed request/response logs",
      "Error tracking",
      "Performance insights",
    ],
    category: "Monitoring",
  },
  {
    id: "alerts",
    icon: AlertTriangle,
    title: "Email Alerts",
    description:
      "Automatic email notifications when your services fail or encounter issues",
    benefits: [
      "Service failure detection",
      "Instant email notifications",
      "Customizable alert rules",
      "Downtime monitoring",
    ],
    category: "Reliability",
  },
  {
    id: "caching",
    icon: Database,
    title: "Built-in Redis Cache",
    description:
      "Integrated Redis caching with granular control over which endpoints to cache",
    benefits: [
      "Redis integration",
      "Per-endpoint cache control",
      "Global cache settings",
      "Cache invalidation",
    ],
    category: "Performance",
  },
  {
    id: "ratelimiting",
    icon: Clock,
    title: "Rate Limiting",
    description:
      "Configurable rate limiting with global settings to protect your APIs from abuse",
    benefits: [
      "Global rate limit controls",
      "Per-endpoint configuration",
      "Customizable time windows",
      "Burst handling",
    ],
    category: "Security",
  },
  {
    id: "cors",
    icon: Lock,
    title: "CORS Management",
    description:
      "Flexible CORS configuration to control cross-origin access to your APIs",
    benefits: [
      "Origin whitelist management",
      "Method-specific controls",
      "Credential handling",
      "Preflight optimization",
    ],
    category: "Security",
  },
];

const comparisons = [
  {
    feature: "Setup Complexity",
    us: "Visual Interface",
    competitors: "Manual Configuration",
    advantage: true,
  },
  {
    feature: "Authentication Setup",
    us: "Built-in & Automatic",
    competitors: "External Integration Required",
    advantage: true,
  },
  {
    feature: "Caching Solution",
    us: "Integrated Redis",
    competitors: "Separate Cache Layer",
    advantage: true,
  },
  {
    feature: "Monitoring & Alerts",
    us: "Built-in Live Logs + Email",
    competitors: "Third-party Tools",
    advantage: true,
  },
];

export default function Docs() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredFeatures = features.filter(
    (feature) =>
      feature.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feature.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feature.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feature.benefits.some((benefit) =>
        benefit.toLowerCase().includes(searchQuery.toLowerCase())
      )
  );

  return (
    <div className="space-y-8 ">
      {/* Hero Section */}
      <div className="relative text-center space-y-8 py-40 mb-56 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 -z-10">
          <div
            className="absolute top-3/4 right-1/4 w-96 h-96 bg-primary/3 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "1s" }}
          ></div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-center gap-3 mb-6">
            <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-primary via-primary-glow to-primary bg-clip-text text-transparent">
              NasGateway
            </h1>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground/90">
              Documentation
            </h2>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-4xl mx-auto leading-relaxed">
              A powerful, easy-to-use API gateway with built-in authentication,
              caching, monitoring, and alerting. Skip the complex setup and
              focus on building great APIs.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-lg text-muted-foreground pt-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/30 backdrop-blur-sm">
              <Zap className="h-5 w-5 text-primary" />
              <span>Easy Setup</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/30 backdrop-blur-sm">
              <Star className="h-5 w-5 text-primary" />
              <span>Production Ready</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/30 backdrop-blur-sm">
              <Shield className="h-5 w-5 text-primary" />
              <span>Secure by Default</span>
            </div>
          </div>
        </div>

        {/* Floating elements animation */}
        <div className="absolute top-16 left-8 opacity-20">
          <div
            className="w-2 h-2 bg-primary rounded-full animate-bounce"
            style={{ animationDelay: "0.5s", animationDuration: "4s" }}
          ></div>
        </div>
        <div className="absolute top-32 right-12 opacity-20">
          <div
            className="w-3 h-3 bg-primary rounded-full animate-bounce"
            style={{ animationDelay: "1.5s", animationDuration: "3.5s" }}
          ></div>
        </div>
        <div className="absolute bottom-20 left-16 opacity-20">
          <div
            className="w-2 h-2 bg-primary rounded-full animate-bounce"
            style={{ animationDelay: "2s", animationDuration: "4.5s" }}
          ></div>
        </div>
        <div className="absolute bottom-32 right-8 opacity-20">
          <div
            className="w-3 h-3 bg-primary rounded-full animate-bounce"
            style={{ animationDelay: "0.8s", animationDuration: "3s" }}
          ></div>
        </div>
      </div>

      {/* Why Choose This Gateway */}
      <Card className="dashboard-panel">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-primary" />
            Why Choose NasGateway?
          </CardTitle>
          <CardDescription>
            Stop wasting time on manual gateway setup - get everything you need
            out of the box
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Benefits */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Key Advantages</h3>
              <div className="space-y-3">
                {[
                  "Easy setup instead of wasting time on manual configuration",
                  "Built-in API key generation and JWT authentication",
                  "Integrated Redis caching with granular endpoint control",
                  "Live request logs for real-time monitoring",
                  "Automatic email alerts when services fail",
                  "Global rate limiting and CORS management",
                ].map((benefit, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Comparison Chart */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">vs. Manual Setup</h3>
              <div className="space-y-2">
                {comparisons.map((item, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-3 gap-2 text-sm py-2 border-b border-border last:border-0"
                  >
                    <span className="font-medium">{item.feature}</span>
                    <span className="text-success font-medium">{item.us}</span>
                    <span className="text-muted-foreground">
                      {item.competitors}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Features Grid */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold">Complete Feature Suite</h2>
          <p className="text-muted-foreground mt-2">
            Everything you need for production-ready API management
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredFeatures.map((feature, index) => (
            <Card
              key={feature.id}
              className="dashboard-panel group hover:scale-[1.02] hover:shadow-lg transition-all duration-300 animate-item"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                    <Badge variant="secondary" className="text-xs">
                      {feature.category}
                    </Badge>
                  </div>
                </div>
                <CardDescription className="mt-2">
                  {feature.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {feature.benefits.map((benefit, benefitIndex) => (
                    <div
                      key={benefitIndex}
                      className="flex items-center gap-2 text-sm"
                    >
                      <ArrowRight className="h-3 w-3 text-primary flex-shrink-0" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredFeatures.length === 0 && (
          <Card className="dashboard-panel">
            <CardContent className="text-center py-12">
              <Search className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-2">No features found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search query to find what you're looking for
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Core Features Deep Dive */}
      <Card className="dashboard-panel">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Core Features Breakdown
          </CardTitle>
          <CardDescription>
            Detailed look at the main features that make this gateway powerful
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-2 mb-2">
                  <Globe className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">
                    Endpoint Creation & Management
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Create API endpoints through an intuitive interface. Configure
                  routing, methods, and transformations without touching
                  configuration files.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-2 mb-2">
                  <Key className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">
                    Automatic API Key Generation
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Generate API keys instantly with built-in validation. Works
                  seamlessly with JWT authentication when both are enabled.
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-2 mb-2">
                  <Database className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Selective Caching</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Built-in Redis caching with granular control. Choose exactly
                  which endpoints to cache and set global cache update rates.
                </p>
              </div>
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">Service Monitoring</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Live logs show real-time API traffic. Get email alerts
                  immediately when services fail or encounter issues.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Refactoring Freedom */}
      <Card className="dashboard-panel">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            Full Code Freedom
          </CardTitle>
          <CardDescription>
            Your code, your way. Complete flexibility to modify and extend.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-center space-y-4 max-w-2xl">
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <RefreshCw className="h-8 w-8 text-primary mx-auto mb-3" />
                <h3 className="text-lg font-semibold mb-2">
                  Want to redesign the code?
                </h3>
                <p className="text-muted-foreground">
                  Go ahead! You have complete freedom to modify, extend, or
                  completely rewrite any part of this codebase. It's designed to
                  be flexible and maintainable, so feel free to make it your own
                  while keeping the core theme.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* How to Use Section */}
      <Card className="dashboard-panel">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            How to Use Your Gateway
          </CardTitle>
          <CardDescription>
            Step-by-step guide to get your API gateway up and running
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Step 1 */}
            <div className="space-y-4 p-4 rounded-lg bg-muted/30 border border-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center font-bold">
                  1
                </div>
                <h3 className="text-lg font-semibold">Create Your Endpoints</h3>
              </div>
              <div className="ml-11 space-y-3">
                <p className="text-muted-foreground">
                  Use the endpoint management interface to create and configure
                  your API routes.
                </p>
                <div className="grid gap-2 md:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <Play className="h-3 w-3 text-primary" />
                    <span className="text-sm">
                      Define endpoint paths and methods
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Play className="h-3 w-3 text-primary" />
                    <span className="text-sm">
                      Configure target backend services
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Play className="h-3 w-3 text-primary" />
                    <span className="text-sm">
                      Enable caching for specific endpoints
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Play className="h-3 w-3 text-primary" />
                    <span className="text-sm">
                      Set up request transformations
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="space-y-4 p-4 rounded-lg bg-muted/30 border border-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center font-bold">
                  2
                </div>
                <h3 className="text-lg font-semibold">
                  Configure Security & Limits
                </h3>
              </div>
              <div className="ml-11 space-y-3">
                <p className="text-muted-foreground">
                  Set up authentication, rate limiting, and CORS policies to
                  secure your APIs.
                </p>
                <div className="grid gap-2 md:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <Shield className="h-3 w-3 text-primary" />
                    <span className="text-sm">
                      Generate API keys automatically
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-3 w-3 text-primary" />
                    <span className="text-sm">Enable JWT authentication</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-3 w-3 text-primary" />
                    <span className="text-sm">Set global rate limits</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-3 w-3 text-primary" />
                    <span className="text-sm">Configure allowed origins</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="space-y-4 p-4 rounded-lg bg-muted/30 border border-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm flex items-center justify-center font-bold">
                  3
                </div>
                <h3 className="text-lg font-semibold">Monitor & Maintain</h3>
              </div>
              <div className="ml-11 space-y-3">
                <p className="text-muted-foreground">
                  Use live logs and email alerts to monitor your API health and
                  performance.
                </p>
                <div className="grid gap-2 md:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-3 w-3 text-primary" />
                    <span className="text-sm">Watch live request logs</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-3 w-3 text-primary" />
                    <span className="text-sm">Track performance metrics</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-3 w-3 text-primary" />
                    <span className="text-sm">
                      Receive email alerts on failures
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-3 w-3 text-primary" />
                    <span className="text-sm">Manage cache performance</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Start */}
      <Card className="dashboard-panel">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-primary" />
            Quick Start Guide
          </CardTitle>
          <CardDescription>
            Get your API gateway running in minutes, not hours
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                  1
                </div>
                <h3 className="font-medium">Add Endpoints</h3>
              </div>
              <p className="text-sm text-muted-foreground ml-8">
                Create your API endpoints using the visual interface - no config
                files needed
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                  2
                </div>
                <h3 className="font-medium">Enable Security</h3>
              </div>
              <p className="text-sm text-muted-foreground ml-8">
                Generate API keys and configure JWT auth with built-in tools
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                  3
                </div>
                <h3 className="font-medium">Monitor & Scale</h3>
              </div>
              <p className="text-sm text-muted-foreground ml-8">
                Watch live logs, get email alerts, and optimize with built-in
                caching
              </p>
            </div>
          </div>
          <Separator className="my-6" />
          <div className="flex items-center justify-center">
            <Button className="bg-gradient-primary hover:opacity-90">
              <Rocket className="mr-2 h-4 w-4" />
              Start Building Your Gateway
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
