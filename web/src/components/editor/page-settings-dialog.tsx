import { useStore } from "@nanostores/react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pageSettingsState, editorActions, $pageSettingsDialogOpen } from "@/state/editor";

interface PageSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PageSettingsDialog() {
  const pageSettings = useStore(pageSettingsState);
  const open = useStore($pageSettingsDialogOpen);
  const [localSettings, setLocalSettings] = useState({
    pageSize: pageSettings.pageSize,
    orientation: pageSettings.orientation,
    marginTop: pageSettings.marginTop,
    marginBottom: pageSettings.marginBottom,
    marginLeft: pageSettings.marginLeft,
    marginRight: pageSettings.marginRight,
    customWidth: pageSettings.customWidth,
    customHeight: pageSettings.customHeight,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update local settings when dialog opens or pageSettings changes
  useEffect(() => {
    if (open) {
      setLocalSettings({
        pageSize: pageSettings.pageSize,
        orientation: pageSettings.orientation,
        marginTop: pageSettings.marginTop,
        marginBottom: pageSettings.marginBottom,
        marginLeft: pageSettings.marginLeft,
        marginRight: pageSettings.marginRight,
        customWidth: pageSettings.customWidth,
        customHeight: pageSettings.customHeight,
      });
      setErrors({});
    }
  }, [pageSettings, open]);

  const pageSizes = [
    { value: "a3", label: "A3 (11.7 × 16.5 in)" },
    { value: "a4", label: "A4 (8.3 × 11.7 in)" },
    { value: "a5", label: "A5 (5.8 × 8.3 in)" },
    { value: "letter", label: "Letter (8.5 × 11 in)" },
    { value: "legal", label: "Legal (8.5 × 14 in)" },
    { value: "tabloid", label: "Tabloid (11 × 17 in)" },
    { value: "custom", label: "Custom" },
  ];

  const orientations = [
    { value: "portrait", label: "Portrait" },
    { value: "landscape", label: "Landscape" },
  ];

  const validateInputs = () => {
    const newErrors: Record<string, string> = {};

    // Validate margins are positive numbers
    const margins = [
      { key: "marginTop", value: localSettings.marginTop, label: "Top margin" },
      { key: "marginBottom", value: localSettings.marginBottom, label: "Bottom margin" },
      { key: "marginLeft", value: localSettings.marginLeft, label: "Left margin" },
      { key: "marginRight", value: localSettings.marginRight, label: "Right margin" },
    ];

    margins.forEach((margin) => {
      const value = parseFloat(margin.value.toString());
      if (isNaN(value) || value < 0) {
        newErrors[margin.key] = `${margin.label} must be a positive number`;
      } else if (value > 5) {
        newErrors[margin.key] = `${margin.label} should be less than 5 inches`;
      }
    });

    // Validate custom dimensions if using custom size
    if (localSettings.pageSize === "custom") {
      const width = parseFloat(localSettings.customWidth.toString());
      const height = parseFloat(localSettings.customHeight.toString());

      if (isNaN(width) || width <= 0) {
        newErrors.customWidth = "Width must be a positive number";
      } else if (width > 50) {
        newErrors.customWidth = "Width must be less than 50 inches";
      }

      if (isNaN(height) || height <= 0) {
        newErrors.customHeight = "Height must be a positive number";
      } else if (height > 50) {
        newErrors.customHeight = "Height must be less than 50 inches";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: string, value: string) => {
    setLocalSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNumberInputChange = (field: string, value: string) => {
    // Only allow numbers and decimal points
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setLocalSettings(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleSubmit = () => {
    if (!validateInputs()) return;

    // Update the page settings state
    editorActions.updatePageSettings({
      pageSize: localSettings.pageSize,
      orientation: localSettings.orientation,
      marginTop: parseFloat(localSettings.marginTop.toString()),
      marginBottom: parseFloat(localSettings.marginBottom.toString()),
      marginLeft: parseFloat(localSettings.marginLeft.toString()),
      marginRight: parseFloat(localSettings.marginRight.toString()),
      customWidth: parseFloat(localSettings.customWidth.toString()),
      customHeight: parseFloat(localSettings.customHeight.toString()),
    });

    $pageSettingsDialogOpen.set(false);
  };

  const handleClose = () => {
    // Reset to current page settings when closing without saving
    setLocalSettings({
      pageSize: pageSettings.pageSize,
      orientation: pageSettings.orientation,
      marginTop: pageSettings.marginTop,
      marginBottom: pageSettings.marginBottom,
      marginLeft: pageSettings.marginLeft,
      marginRight: pageSettings.marginRight,
      customWidth: pageSettings.customWidth,
      customHeight: pageSettings.customHeight,
    });
    setErrors({});
    $pageSettingsDialogOpen.set(false);
  };

  return (
    <Dialog open={open} onOpenChange={() => $pageSettingsDialogOpen.set(!open)}>
      <DialogContent className="sm:max-w-md bg-background">
        <DialogHeader>
          <DialogTitle>Page Settings</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="pageSize">Page Size</Label>
              <Select
                value={localSettings.pageSize}
                onValueChange={(value) => handleInputChange("pageSize", value)}
              >
                <SelectTrigger id="pageSize">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizes.map((size) => (
                    <SelectItem key={size.value} value={size.value}>
                      {size.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="orientation">Orientation</Label>
              <Select
                value={localSettings.orientation}
                onValueChange={(value) => handleInputChange("orientation", value)}
              >
                <SelectTrigger id="orientation">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {orientations.map((orientation) => (
                    <SelectItem key={orientation.value} value={orientation.value}>
                      {orientation.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Custom dimensions - only show when custom size is selected */}
          {localSettings.pageSize === "custom" && (
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <Label htmlFor="customWidth">Width (in)</Label>
                <Input
                  id="customWidth"
                  type="number"
                  step="0.01"
                  value={localSettings.customWidth}
                  onChange={(e) => handleNumberInputChange("customWidth", e.target.value)}
                  className={errors.customWidth ? "border-destructive" : ""}
                />
                {errors.customWidth && (
                  <p className="text-xs text-destructive">{errors.customWidth}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="customHeight">Height (in)</Label>
                <Input
                  id="customHeight"
                  type="number"
                  step="0.01"
                  value={localSettings.customHeight}
                  onChange={(e) => handleNumberInputChange("customHeight", e.target.value)}
                  className={errors.customHeight ? "border-destructive" : ""}
                />
                {errors.customHeight && (
                  <p className="text-xs text-destructive">{errors.customHeight}</p>
                )}
              </div>
            </div>
          )}

          <div className="pt-2">
            <Label className="text-sm font-medium mb-3 block">Margins (inches)</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="marginTop">Top</Label>
                <Input
                  id="marginTop"
                  type="number"
                  step="0.01"
                  value={localSettings.marginTop}
                  onChange={(e) => handleNumberInputChange("marginTop", e.target.value)}
                  className={errors.marginTop ? "border-destructive" : ""}
                />
                {errors.marginTop && (
                  <p className="text-xs text-destructive">{errors.marginTop}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="marginBottom">Bottom</Label>
                <Input
                  id="marginBottom"
                  type="number"
                  step="0.01"
                  value={localSettings.marginBottom}
                  onChange={(e) => handleNumberInputChange("marginBottom", e.target.value)}
                  className={errors.marginBottom ? "border-destructive" : ""}
                />
                {errors.marginBottom && (
                  <p className="text-xs text-destructive">{errors.marginBottom}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="marginLeft">Left</Label>
                <Input
                  id="marginLeft"
                  type="number"
                  step="0.01"
                  value={localSettings.marginLeft}
                  onChange={(e) => handleNumberInputChange("marginLeft", e.target.value)}
                  className={errors.marginLeft ? "border-destructive" : ""}
                />
                {errors.marginLeft && (
                  <p className="text-xs text-destructive">{errors.marginLeft}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="marginRight">Right</Label>
                <Input
                  id="marginRight"
                  type="number"
                  step="0.01"
                  value={localSettings.marginRight}
                  onChange={(e) => handleNumberInputChange("marginRight", e.target.value)}
                  className={errors.marginRight ? "border-destructive" : ""}
                />
                {errors.marginRight && (
                  <p className="text-xs text-destructive">{errors.marginRight}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}