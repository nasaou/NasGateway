import { Search, Moon, Sun, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTheme } from '@/components/theme-provider';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { useGatewayStore } from '@/store/useGatewayStore';

interface HeaderProps {
  children?: ReactNode;
}

export function Header({ children }: HeaderProps) {
  const { searchQuery, setSearchQuery } = useGatewayStore();
  const { theme, setTheme } = useTheme();
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const debounceTimer = useRef<NodeJS.Timeout>();

  // Update local state when searchQuery changes (e.g., from other components)
  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  // Debounce search updates
  const handleSearchChange = (value: string) => {
    setLocalSearch(value);
    
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(() => {
      setSearchQuery(value);
    }, 300);
  };

  const clearSearch = () => {
    setLocalSearch('');
    setSearchQuery('');
  };

  return (
    <header className="flex h-14 sm:h-16 items-center justify-between border-b border-card-border bg-panel-bg px-3 sm:px-6 animate-fade-in">
      {/* Mobile menu button and search */}
      <div className="flex flex-1 items-center gap-2 sm:gap-4">
        {/* Mobile menu button */}
        {children}
        
        <div className="relative max-w-xs sm:max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-3 w-3 sm:h-4 sm:w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search endpoints, API keys..."
            value={localSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-8 sm:pl-10 pr-8 bg-background/50 border-input-border text-xs sm:text-sm h-8 sm:h-10 transition-all duration-200 focus:ring-2 focus:ring-primary/20"
            aria-label="Search endpoints and API keys"
          />
          {localSearch && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-3 w-3 sm:h-4 sm:w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="relative h-8 w-8 sm:h-10 sm:w-10 hover-lift transition-all duration-200"
          aria-label="Toggle theme"
        >
          <Sun className="h-3 w-3 sm:h-4 sm:w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-3 w-3 sm:h-4 sm:w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </div>
    </header>
  );
}