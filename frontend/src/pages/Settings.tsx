import { useState, useEffect } from "react";
import { Save, Database, Shield, Network } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { settingsApi, SettingsSchema } from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// Define a default state that conforms to the SettingsSchema
const defaultSettings: SettingsSchema = {
  max_connections: 1000,
  timeout_ms: 30000,
  allowed_origins: "*",
  enable_rate_limiting: false,
  rate_limit_requests: 100,
  rate_limit_window_s: 60,
  enable_global_cache: false,
  default_ttl_s: 300,
  email_alerts_enabled: false,
  alert_email: "",
};

export default function Settings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch settings from backend
  const { data: settings, isLoading } = useQuery<SettingsSchema>({
    queryKey: ["settings"],
    queryFn: settingsApi.getSettings,
  });

  // Use the defaultSettings as the initial state
  const [localSettings, setLocalSettings] =
    useState<SettingsSchema>(defaultSettings);

  // Update local state when settings are fetched
  useEffect(() => {
    if (settings) {
      setLocalSettings(settings);
    }
  }, [settings]);

  // Mutation for updating settings
  const updateSettingsMutation = useMutation({
    mutationFn: settingsApi.updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast({
        title: "Settings Saved",
        description: "Gateway configuration has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateSettingsMutation.mutate(localSettings);
  };

  // The 'updateSetting' function is now properly typed
  const updateSetting = <T extends keyof SettingsSchema>(
    key: T,
    value: SettingsSchema[T]
  ) => {
    setLocalSettings((prev) => ({ ...prev, [key]: value }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="animate-fade-in">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Settings
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Configure your API gateway settings and preferences
          </p>
        </div>
        <Button
          onClick={handleSave}
          disabled={updateSettingsMutation.isPending}
          className="bg-gradient-primary hover:opacity-90 animate-slide-in"
        >
          <Save className="mr-2 h-4 w-4" />
          {updateSettingsMutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="grid gap-4 sm:gap-6">
        {/* Connection Settings */}
        <Card className="dashboard-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Network className="h-5 w-5 text-primary" />
              Connection Settings
            </CardTitle>
            <CardDescription>
              Configure connection limits and timeout settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="max-connections">Max Connections</Label>
                <Input
                  id="max-connections"
                  type="number"
                  value={localSettings.max_connections}
                  onChange={(e) =>
                    updateSetting("max_connections", parseInt(e.target.value))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeout">Timeout (ms)</Label>
                <Input
                  id="timeout"
                  type="number"
                  value={localSettings.timeout_ms}
                  onChange={(e) =>
                    updateSetting("timeout_ms", parseInt(e.target.value))
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card className="dashboard-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Security & CORS
            </CardTitle>
            <CardDescription>
              CORS and rate limiting configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Enable CORS</Label>
                <p className="text-sm text-muted-foreground">
                  Allow cross-origin requests
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cors-origins">Allowed Origins</Label>
              <Input
                id="cors-origins"
                value={localSettings.allowed_origins}
                onChange={(e) =>
                  updateSetting("allowed_origins", e.target.value)
                }
                placeholder="* or https://example.com"
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Enable Rate Limiting</Label>
                <p className="text-sm text-muted-foreground">
                  Protect against abuse
                </p>
              </div>
              <Switch
                checked={localSettings.enable_rate_limiting}
                onCheckedChange={(checked) =>
                  updateSetting("enable_rate_limiting", checked)
                }
              />
            </div>

            {localSettings.enable_rate_limiting && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="rate-requests">Requests</Label>
                  <Input
                    id="rate-requests"
                    type="number"
                    value={localSettings.rate_limit_requests}
                    onChange={(e) =>
                      updateSetting(
                        "rate_limit_requests",
                        parseInt(e.target.value)
                      )
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rate-window">Window (s)</Label>
                  <Input
                    id="rate-window"
                    type="number"
                    value={localSettings.rate_limit_window_s}
                    onChange={(e) =>
                      updateSetting(
                        "rate_limit_window_s",
                        parseInt(e.target.value)
                      )
                    }
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Cache Settings */}
        <Card className="dashboard-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              Cache Configuration
            </CardTitle>
            <CardDescription>Global caching settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Enable Global Cache</Label>
                <p className="text-sm text-muted-foreground">
                  Cache responses by default
                </p>
              </div>
              <Switch
                checked={localSettings.enable_global_cache}
                onCheckedChange={(checked) =>
                  updateSetting("enable_global_cache", checked)
                }
              />
            </div>

            {localSettings.enable_global_cache && (
              <div className="space-y-2">
                <Label htmlFor="cache-ttl">Default TTL (seconds)</Label>
                <Input
                  id="cache-ttl"
                  type="number"
                  value={localSettings.default_ttl_s}
                  onChange={(e) =>
                    updateSetting("default_ttl_s", parseInt(e.target.value))
                  }
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Email Alerts */}
        <Card className="dashboard-panel">
          <CardHeader>
            <CardTitle>Email Notifications</CardTitle>
            <CardDescription>
              Configure email alerts for gateway events
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Email Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Receive alerts via email
                </p>
              </div>
              <Switch
                checked={localSettings.email_alerts_enabled}
                onCheckedChange={(checked) =>
                  updateSetting("email_alerts_enabled", checked)
                }
              />
            </div>

            {localSettings.email_alerts_enabled && (
              <div className="space-y-2">
                <Label htmlFor="alert-email">Alert Email</Label>
                <Input
                  id="alert-email"
                  type="email"
                  value={localSettings.alert_email}
                  onChange={(e) => updateSetting("alert_email", e.target.value)}
                  placeholder="admin@example.com"
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
