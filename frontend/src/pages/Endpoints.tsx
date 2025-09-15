import { useState } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Globe,
  Lock,
  Database,
  Eye,
  ShieldCheck,
  Zap,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useGatewayStore, Endpoint } from "@/store/useGatewayStore";
import { EndpointDialog } from "@/components/Endpoints/EndpointDialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { endpointsApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

// Define the shape of the 'methods' objects
type Method = {
  method: string;
};

// Define the props for EndpointDetails component
interface EndpointDetailsProps {
  endpoint: Endpoint | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// New: Endpoint Details Component
function EndpointDetails({
  endpoint,
  open,
  onOpenChange,
}: EndpointDetailsProps) {
  if (!endpoint) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Endpoint Details</DialogTitle>
          <DialogDescription>
            Detailed information about the{" "}
            <code className="font-mono bg-muted px-1 rounded">
              {endpoint.path}
            </code>{" "}
            endpoint.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Card>
            <CardHeader>
              <CardTitle>Routing</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <p>
                <span className="font-semibold">Target URL:</span>{" "}
                <code className="font-mono bg-muted px-1 rounded">
                  {endpoint.target_url}
                </code>
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-semibold">Methods</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {endpoint.methods.map((m: Method, i: number) => (
                    <Badge
                      key={i}
                      variant="outline"
                      className="px-2 py-1 text-xs font-medium"
                    >
                      {m.method}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold">Auth Required</p>
                <p>{endpoint.auth_required ? "Yes" : "No"}</p>
              </div>
              <div>
                <p className="font-semibold">JWT Required</p>
                <p>{endpoint.jwt_required ? "Yes" : "No"}</p>
              </div>
              <div>
                <p className="font-semibold">Cache</p>
                <p>
                  {endpoint.cache_enabled
                    ? `${endpoint.cache_ttl}s`
                    : "Disabled"}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Endpoints() {
  const { searchQuery } = useGatewayStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEndpoint, setEditingEndpoint] = useState<Endpoint | null>(null);
  const [viewEndpoint, setViewEndpoint] = useState<Endpoint | null>(null);

  // Fetch endpoints
  const { data: endpoints = [], isLoading } = useQuery<Endpoint[]>({
    queryKey: ["endpoints"],
    queryFn: endpointsApi.getEndpoints,
  });

  // Delete
  const deleteMutation = useMutation({
    mutationFn: endpointsApi.deleteEndpoint,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["endpoints"] });
      toast({
        title: "Success",
        description: "Endpoint deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete endpoint",
        variant: "destructive",
      });
    },
  });

  // Filter
  const filteredEndpoints = endpoints.filter((endpoint: Endpoint) => {
    if (!searchQuery.trim()) return true;

    const search = searchQuery.toLowerCase().trim();
    const path = endpoint.path.toLowerCase();
    const targetUrl = endpoint.target_url.toLowerCase();
    const methods = endpoint.methods.map((m: Method) => m.method.toLowerCase());
    const hasAuth = endpoint.auth_required ? "protected" : "public";
    const hasCache = endpoint.cache_enabled ? "cached" : "";

    return (
      path.includes(search) ||
      targetUrl.includes(search) ||
      methods.some((method) => method.includes(search)) ||
      hasAuth.includes(search) ||
      hasCache.includes(search) ||
      // Search for partial matches in path segments
      path.split("/").some((segment) => segment.includes(search)) ||
      // Search for domain in target URL
      targetUrl
        .replace("https://", "")
        .replace("http://", "")
        .split("/")[0]
        .includes(search)
    );
  });

  // Sort by most recently updated first
  const stats = {
    total: filteredEndpoints.length,
    protected: filteredEndpoints.filter(
      (e) => e.auth_required || e.jwt_required
    ).length,
    cached: filteredEndpoints.filter((e) => e.cache_enabled).length,
    averageCacheTtl:
      filteredEndpoints
        .filter((e) => e.cache_enabled && e.cache_ttl)
        .reduce((acc, e) => acc + (e.cache_ttl || 0), 0) /
      (filteredEndpoints.filter((e) => e.cache_enabled).length || 1),
  };

  const handleEdit = (endpoint: Endpoint) => {
    setEditingEndpoint(endpoint);
    setDialogOpen(true);
  };

  const handleDelete = async (endpointId: number) => {
    if (confirm("Are you sure you want to delete this endpoint?")) {
      deleteMutation.mutate(endpointId);
    }
  };

  const getMethodBadgeVariant = (method: string) => {
    switch (method) {
      case "GET":
        return "default";
      case "POST":
        return "secondary";
      case "PUT":
        return "outline";
      case "DELETE":
        return "destructive";
      default:
        return "default";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Endpoints</h1>
          <p className="text-muted-foreground">
            {filteredEndpoints.length}{" "}
            {filteredEndpoints.length === 1 ? "endpoint" : "endpoints"} found
            {searchQuery ? ` matching "${searchQuery}"` : ""}
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingEndpoint(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Endpoint
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="dashboard-panel card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Endpoints
                </p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card className="dashboard-panel card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Protected
                </p>
                <p className="text-2xl font-bold">{stats.protected}</p>
              </div>
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card className="dashboard-panel card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Cached
                </p>
                <p className="text-2xl font-bold">{stats.cached}</p>
              </div>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card className="dashboard-panel card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Avg. Cache TTL
                </p>
                <p className="text-2xl font-bold">
                  {stats.averageCacheTtl.toFixed(1)}s
                </p>
              </div>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : filteredEndpoints.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Globe className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-1">
              {searchQuery
                ? "No matching endpoints found"
                : "No endpoints configured"}
            </h3>
            <p className="text-sm text-muted-foreground text-center max-w-md mb-4">
              {searchQuery
                ? "Try adjusting your search or create a new endpoint."
                : "Get started by creating your first endpoint."}
            </p>
            <Button
              onClick={() => {
                setEditingEndpoint(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Endpoint
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Path</TableHead>
                <TableHead>Target URL</TableHead>
                <TableHead>Methods</TableHead>
                <TableHead>Authentication</TableHead>
                <TableHead>Cache</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEndpoints.map((endpoint) => (
                <TableRow key={endpoint.id}>
                  <TableCell className="font-mono font-medium">
                    {endpoint.path}
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {endpoint.target_url}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {endpoint.methods.map((method: Method, idx: number) => (
                        <Badge
                          key={idx}
                          variant={getMethodBadgeVariant(method.method)}
                          className="text-xs px-2 py-1"
                        >
                          {method.method}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {endpoint.auth_required && (
                        <div className="flex items-center gap-1 text-warning">
                          <Lock className="h-3 w-3" />
                          <span className="text-xs">Auth</span>
                        </div>
                      )}
                      {endpoint.jwt_required && (
                        <div className="flex items-center gap-1 text-info">
                          <Globe className="h-3 w-3" />
                          <span className="text-xs">JWT</span>
                        </div>
                      )}
                      {!endpoint.auth_required && !endpoint.jwt_required && (
                        <span className="text-xs text-muted-foreground">
                          Public
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {endpoint.cache_enabled ? (
                      <div className="flex items-center gap-1 text-success">
                        <Database className="h-3 w-3" />
                        <span className="text-xs">{endpoint.cache_ttl}s</span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        Disabled
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setViewEndpoint(endpoint)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(endpoint)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(endpoint.id)}
                        className="text-destructive hover:text-destructive"
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
      {/* Endpoint Dialog */}
      <EndpointDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        endpoint={editingEndpoint}
        isEditing={!!editingEndpoint}
      />

      {/* Endpoint Details Modal */}
      <EndpointDetails
        endpoint={viewEndpoint}
        open={!!viewEndpoint}
        onOpenChange={() => setViewEndpoint(null)}
      />
    </div>
  );
}
