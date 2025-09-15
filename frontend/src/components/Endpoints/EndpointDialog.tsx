import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type Endpoint } from "@/store/useGatewayStore";
import { Copy } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { endpointsApi, EndpointCreate } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const endpointSchema = z.object({
  path: z
    .string()
    .min(1, "Path is required")
    .regex(/^\//, "Path must start with /"),
  target_url: z.string().url("Must be a valid URL"),
  methods: z.array(z.string()).min(1, "At least one method is required"),
  auth_required: z.boolean(),
  cache_enabled: z.boolean(),
  cache_ttl: z
    .number()
    .min(1, "Cache TTL must be at least 1 second")
    .optional(),
  jwt_required: z.boolean(),
  jwt_secret: z.string().optional(),
  jwt_issuer: z.string().optional(),
  jwt_algorithm: z.string().optional(),
});

type EndpointFormValues = z.infer<typeof endpointSchema>;

interface EndpointDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  endpoint?: Endpoint | null;
  isEditing: boolean;
}

export function EndpointDialog({
  open,
  onOpenChange,
  endpoint,
  isEditing,
}: EndpointDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EndpointFormValues>({
    resolver: zodResolver(endpointSchema),
    defaultValues: {
      path: "",
      target_url: "",
      methods: ["GET"],
      auth_required: false,
      cache_enabled: false,
      cache_ttl: 300,
      jwt_required: false,
      jwt_secret: "",
      jwt_issuer: "",
      jwt_algorithm: "HS256",
    },
    mode: "onChange",
    reValidateMode: "onChange",
  });

  // Watch for form field changes to show/hide related fields
  const authRequired = form.watch("auth_required");
  const jwtRequired = form.watch("jwt_required");
  const cacheEnabled = form.watch("cache_enabled");

  // Reset JWT fields when JWT is disabled
  useEffect(() => {
    if (!jwtRequired) {
      form.setValue("jwt_secret", "");
      form.setValue("jwt_issuer", "");
      form.setValue("jwt_algorithm", "HS256");
    }
  }, [jwtRequired, form]);

  // Reset form when dialog opens/closes or when editing endpoint changes
  useEffect(() => {
    if (open) {
      if (endpoint && isEditing) {
        const methods = Array.isArray(endpoint.methods)
          ? endpoint.methods.map((m) => m.method)
          : ["GET"];

        form.reset({
          path: endpoint.path || "",
          target_url: endpoint.target_url || "",
          methods: methods.length ? methods : ["GET"],
          auth_required: endpoint.auth_required,
          cache_enabled: endpoint.cache_enabled,
          cache_ttl: endpoint.cache_ttl || 300,
          jwt_required: endpoint.jwt_required,
          jwt_secret: endpoint.jwt_secret || "",
          jwt_issuer: endpoint.jwt_issuer || "",
          jwt_algorithm: endpoint.jwt_algorithm || "HS256",
        });
      } else {
        form.reset({
          path: "",
          target_url: "",
          methods: ["GET"],
          auth_required: false,
          cache_enabled: false,
          cache_ttl: 300,
          jwt_required: false,
          jwt_secret: "",
          jwt_issuer: "",
          jwt_algorithm: "HS256",
        });
      }
    }
  }, [endpoint, isEditing, form, open]);

  // Create mutation for new endpoints
  const createMutation = useMutation({
    mutationFn: (newEndpoint: EndpointCreate) =>
      endpointsApi.createEndpoint(newEndpoint),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["endpoints"] });
      onOpenChange(false);
      toast({
        title: "Endpoint Created",
        description: "A new endpoint has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create endpoint. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update mutation for existing endpoints
  const updateMutation = useMutation({
    mutationFn: (data: { id: number; endpoint: EndpointCreate }) =>
      endpointsApi.updateEndpoint(data.id, data.endpoint),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["endpoints"] });
      onOpenChange(false);
      toast({
        title: "Endpoint Updated",
        description: "Endpoint configuration has been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update endpoint. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (values: EndpointFormValues) => {
    try {
      // Ensure all required fields are present
      if (!values.path || !values.target_url || !values.methods?.length) {
        throw new Error("Missing required fields");
      }

      const endpointData: EndpointCreate = {
        path: values.path,
        target_url: values.target_url,
        methods: values.methods.map((method) => ({ method })),
        auth_required: values.auth_required || false,
        cache_enabled: values.cache_enabled || false,
        cache_ttl: values.cache_enabled ? values.cache_ttl : undefined,
        jwt_required: values.jwt_required || false,
        jwt_secret: values.jwt_required ? values.jwt_secret : undefined,
        jwt_issuer: values.jwt_required ? values.jwt_issuer : undefined,
        jwt_algorithm: values.jwt_required ? values.jwt_algorithm : undefined,
      };

      if (isEditing && endpoint) {
        await updateMutation.mutateAsync({
          id: endpoint.id,
          endpoint: endpointData,
        });
      } else {
        await createMutation.mutateAsync(endpointData);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to save endpoint. Please try again.",
        variant: "destructive",
      });
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Endpoint" : "Create New Endpoint"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the endpoint configuration below."
              : "Configure a new API endpoint for your gateway."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="path"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Path</FormLabel>
                    <FormControl>
                      <Input placeholder="/api/users" {...field} />
                    </FormControl>
                    <FormDescription>
                      The endpoint path (must start with /)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="methods"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>HTTP Methods</FormLabel>
                    <FormControl>
                      <div className="flex flex-wrap gap-2 py-2">
                        {["GET", "POST", "PUT", "DELETE"].map((method) => (
                          <div
                            key={method}
                            className="flex items-center space-x-2"
                          >
                            <input
                              type="checkbox"
                              id={method}
                              checked={field.value.includes(method)}
                              onChange={(e) => {
                                const updatedMethods = e.target.checked
                                  ? [...field.value, method]
                                  : field.value.filter((m) => m !== method);
                                field.onChange(updatedMethods);
                              }}
                              className="rounded border border-input bg-background"
                            />
                            <label
                              htmlFor={method}
                              className="text-sm font-medium"
                            >
                              {method}
                            </label>
                          </div>
                        ))}
                      </div>
                    </FormControl>
                    <FormDescription>
                      Select which HTTP methods this endpoint supports
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="target_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Target URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="http://users-service:8000/"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    The backend service URL to proxy requests to
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="auth_required"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Authentication Required
                        </FormLabel>
                        <FormDescription>
                          Require an API key for access.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch("auth_required") && (
                  <div className="space-y-4 pl-4 border-l-2 border-muted-foreground/20 bg-muted/20 p-4 rounded-md">
                    <FormItem>
                      <FormLabel>API Key</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          <Input
                            readOnly
                            value={
                              isEditing && endpoint?.api_keys?.length
                                ? endpoint.api_keys[0].api_key
                                : "Will be generated upon creation"
                            }
                            className="flex-grow"
                          />
                          {isEditing && endpoint?.api_keys?.length ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => {
                                navigator.clipboard.writeText(
                                  endpoint.api_keys[0].api_key
                                );
                                toast({
                                  title: "Copied!",
                                  description: "API Key copied to clipboard.",
                                });
                              }}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          ) : null}
                        </div>
                      </FormControl>
                      <FormDescription>
                        {isEditing
                          ? "The API key for this endpoint."
                          : "A new key will be generated when you save."}
                      </FormDescription>
                    </FormItem>
                  </div>
                )}

                <FormField
                  control={form.control}
                  name="jwt_required"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Require JWT Authentication
                        </FormLabel>
                        <FormDescription>
                          Enable JWT validation for this endpoint
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={(checked) => {
                            field.onChange(checked);
                            if (!checked) {
                              form.setValue("jwt_secret", "");
                              form.setValue("jwt_issuer", "");
                              form.setValue("jwt_algorithm", "HS256");
                            }
                          }}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch("jwt_required") && (
                  <div className="space-y-4 pl-4 border-l-2 border-muted-foreground/20 bg-muted/20 p-4 rounded-md">
                    <FormField
                      control={form.control}
                      name="jwt_secret"
                      rules={{
                        required: form.watch("jwt_required")
                          ? "JWT Secret is required"
                          : false,
                      }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>JWT Secret</FormLabel>
                          <FormControl>
                            <Input
                              type={field.value ? "password" : "text"}
                              placeholder="Enter your JWT secret key"
                              {...field}
                              value={field.value || ""}
                            />
                          </FormControl>
                          <FormDescription>
                            The secret key used to verify JWT tokens
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="jwt_issuer"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Issuer (Optional)</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., your-issuer"
                                {...field}
                                value={field.value || ""}
                              />
                            </FormControl>
                            <FormDescription>
                              The issuer claim to validate (iss)
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="jwt_algorithm"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Algorithm</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select algorithm" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {["HS256", "HS384", "HS512"].map((algo) => (
                                  <SelectItem
                                    key={algo}
                                    value={algo.toLowerCase()}
                                  >
                                    {algo}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormDescription>Hashing algorithm</FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="cache_enabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">
                          Enable Caching
                        </FormLabel>
                        <FormDescription>
                          Cache responses for performance
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {form.watch("cache_enabled") && (
                  <FormField
                    control={form.control}
                    name="cache_ttl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cache TTL (seconds)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseInt(e.target.value))
                            }
                          />
                        </FormControl>
                        <FormDescription>
                          How long to cache responses
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-gradient-primary hover:opacity-90"
              >
                {isLoading
                  ? "Saving..."
                  : isEditing
                  ? "Update Endpoint"
                  : "Create Endpoint"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
