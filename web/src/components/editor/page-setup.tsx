'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { FileText, Settings } from 'lucide-react';

// Standard page sizes (width x height in inches)
const PAGE_SIZES = [
  { name: 'Letter', width: 8.5, height: 11, id: 'letter' },
  { name: 'Legal', width: 8.5, height: 14, id: 'legal' },
  { name: 'Tabloid', width: 11, height: 17, id: 'tabloid' },
  { name: 'A4', width: 8.27, height: 11.69, id: 'a4' },
  { name: 'A3', width: 11.69, height: 16.54, id: 'a3' },
  { name: 'A5', width: 5.83, height: 8.27, id: 'a5' },
  { name: 'Custom', width: 8.5, height: 11, id: 'custom' },
];

const ORIENTATIONS = [
  { name: 'Portrait', id: 'portrait' },
  { name: 'Landscape', id: 'landscape' },
];

interface PageSettings {
  pageSize: string;
  orientation: string;
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
  customWidth: number;
  customHeight: number;
}

const DEFAULT_SETTINGS: PageSettings = {
  pageSize: 'letter',
  orientation: 'portrait',
  marginTop: 1,
  marginBottom: 1,
  marginLeft: 1,
  marginRight: 1,
  customWidth: 8.5,
  customHeight: 11,
};

export function PageSetup() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<PageSettings>(DEFAULT_SETTINGS);
  const [tempSettings, setTempSettings] = useState<PageSettings>(DEFAULT_SETTINGS);

  const selectedPageSize = PAGE_SIZES.find(size => size.id === tempSettings.pageSize) || PAGE_SIZES[0];
  
  const getDisplayDimensions = () => {
    if (tempSettings.pageSize === 'custom') {
      return tempSettings.orientation === 'landscape' 
        ? { width: tempSettings.customHeight, height: tempSettings.customWidth }
        : { width: tempSettings.customWidth, height: tempSettings.customHeight };
    }
    
    return tempSettings.orientation === 'landscape'
      ? { width: selectedPageSize.height, height: selectedPageSize.width }
      : { width: selectedPageSize.width, height: selectedPageSize.height };
  };

  const dimensions = getDisplayDimensions();

  const handleApply = () => {
    setSettings(tempSettings);
    // TODO: Apply settings to editor
    setOpen(false);
  };

  const handleCancel = () => {
    setTempSettings(settings);
    setOpen(false);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      setTempSettings(settings);
    }
    setOpen(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 sm:h-8 sm:w-8 p-0 transition-all hover:bg-muted"
          aria-label="Page setup"
        >
          <FileText className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Page setup
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Settings Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Page Size */}
            <div className="space-y-3">
              <Label className="text-base font-medium">Page size</Label>
              <Select
                value={tempSettings.pageSize}
                onValueChange={(value) =>
                  setTempSettings(prev => ({ ...prev, pageSize: value }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_SIZES.map((size) => (
                    <SelectItem key={size.id} value={size.id}>
                      {size.name} {size.id !== 'custom' && `(${size.width}" × ${size.height}")`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Custom Dimensions */}
            {tempSettings.pageSize === 'custom' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customWidth">Width (inches)</Label>
                  <Input
                    id="customWidth"
                    type="number"
                    min="1"
                    max="50"
                    step="0.1"
                    value={tempSettings.customWidth}
                    onChange={(e) =>
                      setTempSettings(prev => ({ ...prev, customWidth: parseFloat(e.target.value) || 8.5 }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customHeight">Height (inches)</Label>
                  <Input
                    id="customHeight"
                    type="number"
                    min="1"
                    max="50"
                    step="0.1"
                    value={tempSettings.customHeight}
                    onChange={(e) =>
                      setTempSettings(prev => ({ ...prev, customHeight: parseFloat(e.target.value) || 11 }))
                    }
                  />
                </div>
              </div>
            )}

            {/* Orientation */}
            <div className="space-y-3">
              <Label className="text-base font-medium">Orientation</Label>
              <div className="flex gap-2">
                {ORIENTATIONS.map((orientation) => (
                  <Button
                    key={orientation.id}
                    variant={tempSettings.orientation === orientation.id ? "default" : "outline"}
                    size="sm"
                    onClick={() =>
                      setTempSettings(prev => ({ ...prev, orientation: orientation.id }))
                    }
                    className="flex-1"
                  >
                    {orientation.name}
                  </Button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Margins */}
            <div className="space-y-4">
              <Label className="text-base font-medium">Margins (inches)</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="marginTop">Top</Label>
                  <Input
                    id="marginTop"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={tempSettings.marginTop}
                    onChange={(e) =>
                      setTempSettings(prev => ({ ...prev, marginTop: parseFloat(e.target.value) || 1 }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="marginBottom">Bottom</Label>
                  <Input
                    id="marginBottom"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={tempSettings.marginBottom}
                    onChange={(e) =>
                      setTempSettings(prev => ({ ...prev, marginBottom: parseFloat(e.target.value) || 1 }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="marginLeft">Left</Label>
                  <Input
                    id="marginLeft"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={tempSettings.marginLeft}
                    onChange={(e) =>
                      setTempSettings(prev => ({ ...prev, marginLeft: parseFloat(e.target.value) || 1 }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="marginRight">Right</Label>
                  <Input
                    id="marginRight"
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={tempSettings.marginRight}
                    onChange={(e) =>
                      setTempSettings(prev => ({ ...prev, marginRight: parseFloat(e.target.value) || 1 }))
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Preview Panel */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Preview</Label>
            <div className="border rounded-lg p-4 bg-muted/20 flex justify-center items-center min-h-[300px]">
              <div className="relative">
                {/* Page Preview */}
                <div
                  className="bg-white border-2 border-border shadow-md relative"
                  style={{
                    width: `${Math.min(120, dimensions.width * 12)}px`,
                    height: `${Math.min(160, dimensions.height * 12)}px`,
                    aspectRatio: `${dimensions.width} / ${dimensions.height}`,
                  }}
                >
                  {/* Margin Preview */}
                  <div
                    className="absolute bg-blue-100 border border-blue-200"
                    style={{
                      top: `${(tempSettings.marginTop / dimensions.height) * 100}%`,
                      left: `${(tempSettings.marginLeft / dimensions.width) * 100}%`,
                      right: `${(tempSettings.marginRight / dimensions.width) * 100}%`,
                      bottom: `${(tempSettings.marginBottom / dimensions.height) * 100}%`,
                    }}
                  />
                  
                  {/* Sample Content Lines */}
                  <div className="absolute inset-0 p-2 space-y-1">
                    {[...Array(8)].map((_, i) => (
                      <div
                        key={i}
                        className="h-1 bg-neutral-300 rounded"
                        style={{
                          width: `${Math.max(60, Math.random() * 80)}%`,
                          marginTop: `${tempSettings.marginTop * 2}px`,
                          marginLeft: `${tempSettings.marginLeft * 2}px`,
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Dimensions Label */}
                <div className="mt-2 text-center text-sm text-muted-foreground">
                  {dimensions.width.toFixed(1)}" × {dimensions.height.toFixed(1)}"
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleApply}>
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}