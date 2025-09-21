
import { useEffect, useState } from "react";
import { inventoryDataService } from "@/services/inventoryDataService";
import { useToast } from "@/hooks/use-toast";

export const useAppInitialization = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('Initializing app...');
        
        // Load app data with timeout from local storage
        console.log('Loading app data...');
        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('Data loading timeout')), 15000);
        });
        
        await Promise.race([
          inventoryDataService.loadAllItems(),
          timeoutPromise
        ]);
        
        setIsInitialized(true);
        setError(null);
        console.log('App initialized successfully');
      } catch (error) {
        console.error('Error initializing app:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown initialization error';
        setError(errorMessage);
        
        toast({
          title: "Initialization Error",
          description: `${errorMessage}. The app will continue with empty data.`,
          variant: "destructive",
        });
        
        // Set initialized to true anyway to allow the app to function
        setIsInitialized(true);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, [toast]);

  return { isInitialized, isLoading, error };
};
