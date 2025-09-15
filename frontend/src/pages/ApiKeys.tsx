import { useState } from 'react';
import { Copy, Key } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { endpointsApi } from '@/lib/api';
import { useGatewayStore, type Endpoint } from '@/store/useGatewayStore';
import { useToast } from '@/hooks/use-toast';
import { EndpointResponse as BackendEndpoint } from '@/lib/api';

export default function ApiKeys() {
  const { searchQuery } = useGatewayStore();
  const { toast } = useToast();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const { data: endpoints = [], isLoading } = useQuery<Endpoint[], Error>({
    queryKey: ['endpoints'],
    queryFn: async (): Promise<Endpoint[]> => {
      try {
        const backendEndpoints = await endpointsApi.getEndpoints();
        return backendEndpoints.map((endpoint: BackendEndpoint) => ({
          ...endpoint,
        }));
      } catch (error) {
        console.error('Error fetching endpoints:', error);
        toast({
          title: 'Error',
          description: 'Failed to load endpoints',
          variant: 'destructive',
        });
        return [];
      }
    },
  });

  const allApiKeys = endpoints.flatMap(e => e.api_keys?.map(k => ({ ...k, endpointPath: e.path })) || []);

  const filteredApiKeys = allApiKeys.filter(key => {
    if (!searchQuery.trim()) return true;
    
    const search = searchQuery.toLowerCase().trim();
    const keyId = key.id?.toString().toLowerCase() || '';
    const keyValue = key.api_key.toLowerCase();
    const description = key.description?.toLowerCase() || '';
    const endpointPath = key.endpointPath?.toLowerCase() || '';

    return (
      keyId.includes(search) ||
      keyValue.includes(search) ||
      description.includes(search) ||
      endpointPath.includes(search) ||
      // Search for partial matches in the API key (first 4 and last 4 characters)
      (keyValue.startsWith(search) || keyValue.endsWith(search)) ||
      // Search for partial matches in the description
      description.split(' ').some(word => word.startsWith(search)) ||
      // Search for partial matches in the endpoint path
      endpointPath.split('/').some(segment => segment.includes(search))
    );
  });

  // Sort by most recently created first
  const sortedApiKeys = [...filteredApiKeys].sort((a, b) => {
    const dateA = new Date(a.created_at || 0).getTime();
    const dateB = new Date(b.created_at || 0).getTime();
    return dateB - dateA;
  });

  const handleCopy = async (apiKey: string) => {
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopiedKey(apiKey);
      setTimeout(() => setCopiedKey(null), 2000);
      toast({
        title: 'Copied to clipboard',
        description: 'API key has been copied to your clipboard.',
      });
    } catch (error) {
      toast({
        title: 'Failed to copy',
        description: 'Could not copy API key to clipboard. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const maskApiKey = (key?: string | null): string => {
    if (!key) return '';
    const visibleChars = 8;
    return key.length > visibleChars 
      ? `${key.slice(0, visibleChars)}${'*'.repeat(key.length - visibleChars)}` 
      : key;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">API Keys</h1>
          <p className="text-muted-foreground">
            {filteredApiKeys.length} {filteredApiKeys.length === 1 ? 'key' : 'keys'} found
            {searchQuery ? ` matching "${searchQuery}"` : ''}
          </p>
        </div>
      </div>

      

      {sortedApiKeys.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Key className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-1">
              {searchQuery ? 'No matching API keys found' : 'No API keys found'}
            </h3>
            <p className="text-sm text-muted-foreground text-center max-w-md">
              {searchQuery
                ? 'Try adjusting your search or create a new API key.'
                : 'Get started by creating a new API key.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Active API Keys</CardTitle>
            <CardDescription>
              API keys are now managed within their respective endpoints.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>API Key</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Endpoint</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedApiKeys.map((key) => (
                  <TableRow key={key.id}>
                    <TableCell className="font-mono text-sm">
                      {copiedKey === key.api_key ? (
                        <span className="text-green-500">Copied!</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span>{maskApiKey(key.api_key || '')}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => key.api_key && handleCopy(key.api_key)}
                            className="h-6 w-6 p-0"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>{key.description || '-'}</TableCell>
                    <TableCell className="font-mono text-sm">
                      {key.endpointPath}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
