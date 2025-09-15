import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface EndpointInfoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  endpoint: {
    id: string;
    path: string;
    target_url: string;
    methods: Array<{ method: string }>;
    auth_required: boolean;
    cache_enabled: boolean;
    cache_ttl?: number;
  };
  baseUrl: string;
}

export function EndpointInfoDialog({
  open,
  onOpenChange,
  endpoint,
  baseUrl,
}: EndpointInfoDialogProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const fullUrl = `${baseUrl}${endpoint.path}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied to clipboard",
        description: "The endpoint URL has been copied to your clipboard.",
      });
    } catch (err) {
      console.error("Failed to copy:", err);
      toast({
        title: "Error",
        description: "Failed to copy to clipboard. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Endpoint Details
            <div className="flex-1 flex gap-2 flex-wrap">
              {endpoint.methods.map((method) => (
                <Badge
                  key={method.method}
                  variant="outline"
                  className={`px-2 py-1 text-xs font-mono ${
                    method.method === "GET"
                      ? "bg-green-100 text-green-800 border-green-200"
                      : method.method === "POST"
                      ? "bg-blue-100 text-blue-800 border-blue-200"
                      : method.method === "PUT"
                      ? "bg-yellow-100 text-yellow-800 border-yellow-200"
                      : method.method === "DELETE"
                      ? "bg-red-100 text-red-800 border-red-200"
                      : "bg-gray-100 text-gray-800 border-gray-200"
                  }`}
                >
                  {method.method}
                </Badge>
              ))}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-1">Endpoint URL</h3>
            <div className="flex items-center gap-2">
              <code className="flex-1 p-2 bg-gray-50 rounded-md text-sm font-mono break-all">
                {fullUrl}
              </code>
              <Button
                variant="outline"
                size="icon"
                onClick={copyToClipboard}
                className="shrink-0"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Target URL</h3>
              <div className="p-2 bg-gray-50 rounded-md text-sm font-mono break-all">
                {endpoint.target_url}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Status</h3>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                <span className="text-sm">Active</span>
              </div>
            </div>

            {endpoint.cache_enabled && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Cache TTL</h3>
                <div className="text-sm">
                  {endpoint.cache_ttl} seconds
                </div>
              </div>
            )}

            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">Authentication</h3>
              <div className="text-sm">
                {endpoint.auth_required ? "Required" : "Not Required"}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t">
            <h3 className="text-sm font-medium text-gray-500 mb-2">How to use</h3>
            <div className="bg-gray-50 p-3 rounded-md">
              <pre className="text-xs bg-black text-white p-3 rounded overflow-x-auto">
                <code>
                  {`// Example using fetch
fetch('${fullUrl}', {
  method: '${endpoint.methods[0]?.method || 'GET'}'${endpoint.auth_required ? ',\n  headers: {\n    \'Authorization\': \'Bearer YOUR_API_KEY\'\n  }' : ''}
})
  .then(response => response.json())
  .catch(error => console.error('Error:', error));`}
                </code>
              </pre>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
