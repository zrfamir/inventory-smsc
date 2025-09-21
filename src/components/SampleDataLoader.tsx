import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, Upload } from 'lucide-react'
import { loadSampleData, hasSampleData } from '@/utils/loadSampleData'
import { useToast } from '@/hooks/use-toast'

interface SampleDataLoaderProps {
  onDataLoaded?: () => void
}

export function SampleDataLoader({ onDataLoaded }: SampleDataLoaderProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  
  const handleLoadSampleData = async () => {
    setIsLoading(true)
    
    try {
      await loadSampleData()
      
      toast({
        title: "Sample Data Loaded",
        description: "Successfully loaded sample inventory data for testing.",
      })
      
      onDataLoaded?.()
    } catch (error) {
      console.error('Failed to load sample data:', error)
      
      toast({
        title: "Error",
        description: "Failed to load sample data. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Don't show if data already exists
  if (hasSampleData()) {
    return null
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <Package className="mx-auto h-12 w-12 text-muted-foreground mb-2" />
        <CardTitle>No Inventory Data Found</CardTitle>
        <CardDescription>
          Get started by loading some sample inventory data to explore the features.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button 
          onClick={handleLoadSampleData} 
          disabled={isLoading}
          className="w-full"
        >
          <Upload className="mr-2 h-4 w-4" />
          {isLoading ? 'Loading...' : 'Load Sample Data'}
        </Button>
      </CardContent>
    </Card>
  )
}