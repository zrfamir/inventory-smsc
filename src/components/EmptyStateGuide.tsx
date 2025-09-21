import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Package, Plus, FileSpreadsheet } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ModernCard } from '@/components/ui/modern-card'
import { InfoTooltip } from '@/components/ui/info-tooltip'

export function EmptyStateGuide() {
  const navigate = useNavigate()

  return (
    <ModernCard 
      variant="elevated"
      className="w-full max-w-md mx-auto animate-fade-slide-in"
    >
      <div className="text-center space-y-lg">
        <div className="flex flex-col items-center gap-md">
          <div className="p-4 bg-primary/10 rounded-full border border-primary/20">
            <Package className="h-8 w-8 text-primary" />
          </div>
          <div className="space-y-2">
            <h3 className="heading-secondary">Welcome to Your Inventory</h3>
            <div className="flex items-center justify-center gap-2">
              <p className="text-caption text-center">
                Start building your inventory by adding items manually or importing from an Excel file.
              </p>
              <InfoTooltip 
                content="You can always access these options from the navigation menu. Manual entry gives you more control, while Excel import is faster for bulk data."
                side="bottom"
              />
            </div>
          </div>
        </div>
        
        <div className="space-y-sm">
          <Button 
            onClick={() => navigate('/editor')}
            className="w-full btn-primary-gradient"
            size="lg"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Items Manually
          </Button>
          
          <Button 
            onClick={() => navigate('/settings')}
            variant="outline"
            className="w-full btn-modern hover:bg-muted/50"
            size="lg"
          >
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Import from Excel
          </Button>
        </div>
      </div>
    </ModernCard>
  )
}