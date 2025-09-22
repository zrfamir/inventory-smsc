import JSZip from 'jszip';
import { inventoryDataService } from './inventoryDataService';
import { type InventoryItem } from './inventoryDataService';

export const imageExportService = {
  exportAllImages: async (): Promise<boolean> => {
    try {
      const items = inventoryDataService.getAllItems();
      const itemsWithImages = items.filter(item => item.images && item.images.length > 0);
      
      if (itemsWithImages.length === 0) {
        throw new Error('No items with images found to export');
      }

      const zip = new JSZip();
      
      // Create a mapping file for reference
      const imageMapping: any[] = [];
      
      for (const item of itemsWithImages) {
        if (item.images && item.images.length > 0) {
          for (let i = 0; i < item.images.length; i++) {
            const imageUrl = item.images[i];
            
            try {
              // Fetch the image data
              const response = await fetch(imageUrl);
              if (!response.ok) continue;
              
              const blob = await response.blob();
              const fileExtension = imageExportService.getFileExtension(imageUrl) || 'jpg';
              const filename = `${item.itemId}_${i + 1}.${fileExtension}`;
              
              // Add image to zip
              zip.file(`images/${filename}`, blob);
              
              // Add to mapping
              imageMapping.push({
                filename,
                itemId: item.itemId,
                itemName: item.name,
                imageIndex: i,
                originalUrl: imageUrl
              });
            } catch (error) {
              console.warn(`Failed to export image for item ${item.itemId}:`, error);
            }
          }
        }
      }
      
      // Add mapping file to zip
      const mappingJson = JSON.stringify(imageMapping, null, 2);
      zip.file('image_mapping.json', mappingJson);
      
      // Generate and download zip file
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = `inventory_images_${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      return true;
    } catch (error) {
      console.error('Image export failed:', error);
      throw error;
    }
  },

  importImages: async (zipFile: File): Promise<{ success: number; errors: string[] }> => {
    const result = { success: 0, errors: [] as string[] };
    
    try {
      const zip = new JSZip();
      const zipContent = await zip.loadAsync(zipFile);
      
      // Look for mapping file first
      const mappingFile = zipContent.file('image_mapping.json');
      let imageMapping: any[] = [];
      
      if (mappingFile) {
        const mappingContent = await mappingFile.async('text');
        imageMapping = JSON.parse(mappingContent);
      }
      
      // Process each image file
      const imageFiles = Object.keys(zipContent.files).filter(
        filename => filename.startsWith('images/') && !zipContent.files[filename].dir
      );
      
      for (const filename of imageFiles) {
        try {
          const file = zipContent.files[filename];
          if (!file) continue;
          
          const blob = await file.async('blob');
          
          // Convert blob to data URL
          const dataUrl = await imageExportService.blobToDataUrl(blob);
          
          // Find corresponding item
          const imageName = filename.replace('images/', '');
          const mapping = imageMapping.find(m => m.filename === imageName);
          
          if (mapping && mapping.itemId) {
            // Update existing item
            const items = inventoryDataService.getAllItems();
            const item = items.find(item => item.itemId === mapping.itemId);
            if (item) {
              const updatedImages = [...(item.images || [])];
              
              // Replace or add image at the specified index
              if (mapping.imageIndex !== undefined) {
                updatedImages[mapping.imageIndex] = dataUrl;
              } else {
                updatedImages.push(dataUrl);
              }
              
              const updatedItem = { ...item, images: updatedImages };
              await inventoryDataService.updateItem(updatedItem);
              result.success++;
            } else {
              result.errors.push(`Item with ID ${mapping.itemId} not found for image ${imageName}`);
            }
          } else {
            // Try to match by filename pattern (itemId_number.ext)
            const match = imageName.match(/^([^_]+)_(\d+)\./);
            if (match) {
              const itemId = match[1];
              const items = inventoryDataService.getAllItems();
              const item = items.find(item => item.itemId === itemId);
              
              if (item) {
                const updatedImages = [...(item.images || []), dataUrl];
                const updatedItem = { ...item, images: updatedImages };
                await inventoryDataService.updateItem(updatedItem);
                result.success++;
              } else {
                result.errors.push(`Item with ID ${itemId} not found for image ${imageName}`);
              }
            } else {
              result.errors.push(`Could not determine item ID for image ${imageName}`);
            }
          }
        } catch (error) {
          result.errors.push(`Failed to process image ${filename}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
      
      return result;
    } catch (error) {
      throw new Error(`Failed to process ZIP file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  getFileExtension: (url: string): string | null => {
    try {
      const pathname = new URL(url).pathname;
      const extension = pathname.split('.').pop();
      return extension && ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension.toLowerCase()) 
        ? extension.toLowerCase() 
        : null;
    } catch {
      return null;
    }
  },

  blobToDataUrl: (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
};