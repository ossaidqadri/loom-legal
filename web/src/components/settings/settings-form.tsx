import React, { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export function SettingsForm() {
  const [timeFormat, setTimeFormat] = useState<"12" | "24">("12");
  const [startupBehavior, setStartupBehavior] = useState(false);
  const [defaultChatView, setDefaultChatView] = useState<"recent" | "new">(
    "recent",
  );
  const [regionalJurisdiction, setRegionalJurisdiction] = useState("");
  const [keyboardShortcuts, setKeyboardShortcuts] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);

  const handleClearCache = () => {
    // Handle clear cache functionality
    console.log("Clearing cache...");
  };

  return (
    <div className="space-y-8">
      {/* Time Format */}
      <div className="space-y-4">
        <h3 className="text-[20px] font-medium text-black">Time Format</h3>
        <div className="flex items-center space-x-8">
          <div className="flex items-center space-x-3">
            <Checkbox
              checked={timeFormat === "12"}
              onCheckedChange={() => setTimeFormat("12")}
            />
            <label className="text-[20px] text-black font-normal">
              12-Hour
            </label>
          </div>
          <div className="flex items-center space-x-3">
            <Checkbox
              checked={timeFormat === "24"}
              onCheckedChange={() => setTimeFormat("24")}
            />
            <label className="text-[20px] text-black font-normal">
              24-Hour
            </label>
          </div>
        </div>
      </div>

      {/* Startup Behavior */}
      <div className="space-y-4">
        <h3 className="text-[20px] font-medium text-black">Startup Behavior</h3>
        <div className="flex items-center space-x-3">
          <Checkbox
            checked={startupBehavior}
            onCheckedChange={(checked) => setStartupBehavior(!!checked)}
          />
          <label className="text-[20px] text-black font-normal">
            Open Lexa on system launch
          </label>
        </div>
      </div>

      {/* Default Chat View */}
      <div className="space-y-4">
        <h3 className="text-[20px] font-medium text-black">
          Default Chat View
        </h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-3">
            <Checkbox
              checked={defaultChatView === "recent"}
              onCheckedChange={() => setDefaultChatView("recent")}
            />
            <label className="text-[20px] text-black font-normal">
              Show recent chats
            </label>
          </div>
          <div className="flex items-center space-x-3">
            <Checkbox
              checked={defaultChatView === "new"}
              onCheckedChange={() => setDefaultChatView("new")}
            />
            <label className="text-[20px] text-black font-normal">
              Start new chat
            </label>
          </div>
        </div>
      </div>

      {/* Regional Jurisdiction */}
      <div className="space-y-4 max-w-[400px]">
        <h3 className="text-[20px] font-medium text-black">
          Regional Jurisdiction
        </h3>
        <Select
          value={regionalJurisdiction}
          onValueChange={setRegionalJurisdiction}
        >
          <SelectTrigger className="w-full h-12 border border-[#dcddde] rounded-md">
            <SelectValue placeholder="Select Regional Jurisdiction" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pakistan">Pakistan</SelectItem>
            <SelectItem value="punjab">Punjab</SelectItem>
            <SelectItem value="sindh">Sindh</SelectItem>
            <SelectItem value="kpk">Khyber Pakhtunkhwa</SelectItem>
            <SelectItem value="balochistan">Balochistan</SelectItem>
            <SelectItem value="islamabad">
              Islamabad Capital Territory
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Enable Keyboard Shortcuts */}
      <div className="space-y-4">
        <h3 className="text-[20px] font-medium text-black">
          Enable Keyboard Shortcuts
        </h3>
        <Switch
          checked={keyboardShortcuts}
          onCheckedChange={setKeyboardShortcuts}
          className="data-[state=checked]:bg-neutral-800 data-[state=unchecked]:bg-neutral-100"
        />
      </div>

      {/* Confirm Before Closing Chat Window */}
      <div className="space-y-4">
        <h3 className="text-[20px] font-medium text-black">
          Confirm Before Closing Chat Window
        </h3>
        <div className="flex items-center space-x-3">
          <Checkbox
            checked={confirmClose}
            onCheckedChange={(checked) => setConfirmClose(!!checked)}
          />
          <label className="text-[20px] text-black font-normal">
            Ask for confirmation before closing
          </label>
        </div>
      </div>

      {/* Clear Cached Data */}
      <div className="space-y-4">
        <h3 className="text-[20px] font-medium text-black">
          Clear Cached Data
        </h3>
        <Button
          onClick={handleClearCache}
          variant="outline"
          className="bg-white border-2 border-[#c5c0c0] text-[#727272] px-[42px] py-[15px] rounded-md text-[12px] font-semibold hover:bg-neutral-50"
        >
          Clear all
        </Button>
      </div>
    </div>
  );
}
