import { Activity, TrendingUp, Users, Globe, Clock, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useGatewayStore } from '@/store/useGatewayStore';
import { useQuery } from '@tanstack/react-query';
import { endpointsApi, settingsApi } from '@/lib/api';
import { Badge } from '@/components/ui/badge';

export default function Dashboard() {
  const { logs } = useGatewayStore();

  // Fetch data from backend
  const { data: endpoints = [] } = useQuery({
    queryKey: ['endpoints'],
    queryFn: endpointsApi.getEndpoints,
  });

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsApi.getSettings,
  });

  // Calculate stats from real data
  const stats = {
    totalEndpoints: Array.isArray(endpoints) ? endpoints.length : 0,
    securedEndpoints: Array.isArray(endpoints) ? endpoints.filter(e => e.auth_required || e.jwt_required).length : 0,
    cachedEndpoints: Array.isArray(endpoints) ? endpoints.filter(e => e.cache_enabled).length : 0,
    recentLogs: Array.isArray(logs) ? logs.length : 0,
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-fade-in">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Monitor your API gateway performance and activity
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="dashboard-panel card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Endpoints</p>
                <p className="text-2xl font-bold">{stats.totalEndpoints}</p>
                <p className="text-xs text-muted-foreground">Configured endpoints</p>
              </div>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card className="dashboard-panel card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Secured Endpoints</p>
                <p className="text-2xl font-bold">{stats.securedEndpoints}</p>
                <p className="text-xs text-muted-foreground">With authentication</p>
              </div>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card className="dashboard-panel card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Cached Endpoints</p>
                <p className="text-2xl font-bold">{stats.cachedEndpoints}</p>
                <p className="text-xs text-muted-foreground">Performance optimized</p>
              </div>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card className="dashboard-panel card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Recent Logs</p>
                <p className="text-2xl font-bold">{stats.recentLogs}</p>
                <p className="text-xs text-muted-foreground">Last 24 hours</p>
              </div>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity and Endpoints Grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="dashboard-panel card-hover">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Latest gateway events and system logs
            </CardDescription>
          </CardHeader>
          <CardContent>
            {Array.isArray(logs) && logs.length > 0 ? (
              <div className="space-y-4">
                {logs.slice(0, 6).map((log, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg bg-background border animate-item"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-2 w-2 rounded-full ${
                          log.level === 'ERROR' ? 'bg-destructive' :
                          log.level === 'WARNING' ? 'bg-warning' :
                          log.level === 'SUCCESS' ? 'bg-success' : 'bg-info'
                        }`}
                      />
                      <div>
                        <p className="text-sm font-medium">{log.message}</p>
                        <p className="text-xs text-muted-foreground">
                          {log.endpoint && `${log.method} ${log.endpoint}`} • {log.timestamp}
                        </p>
                      </div>
                    </div>
                    {log.status_code && (
                      <span className="text-xs bg-secondary px-2 py-1 rounded">
                        {log.status_code}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Activity className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium mb-2">No recent activity</h3>
                <p className="text-muted-foreground">
                  Gateway events and logs will appear here
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Endpoint Overview */}
        <Card className="dashboard-panel card-hover">
          <CardHeader>
            <CardTitle>Endpoint Overview</CardTitle>
            <CardDescription>
              Quick overview of configured endpoints
            </CardDescription>
          </CardHeader>
          <CardContent>
            {Array.isArray(endpoints) && endpoints.length > 0 ? (
              <div className="space-y-3">
                {endpoints.slice(0, 5).map((endpoint, index) => (
                  <div
                    key={endpoint.id}
                    className="flex items-center justify-between p-3 rounded-lg border bg-background/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        {endpoint.auth_required && (
                          <Badge variant="secondary" className="text-xs">Auth</Badge>
                        )}
                        {endpoint.cache_enabled && (
                          <Badge variant="outline" className="text-xs">Cache</Badge>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-mono font-medium">{endpoint.path}</p>
                        <p className="text-xs text-muted-foreground">
                          {Array.isArray(endpoint.methods) ? endpoint.methods.map(m => m.method).join(', ') : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-success">
                      <CheckCircle className="h-3 w-3" />
                      <span className="text-xs">Active</span>
                    </div>
                  </div>
                ))}
                {endpoints.length > 5 && (
                  <p className="text-xs text-muted-foreground text-center pt-2">
                    And {endpoints.length - 5} more endpoints...
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <Globe className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium mb-2">No endpoints configured</h3>
                <p className="text-muted-foreground">
                  Start by adding your first API endpoint
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}