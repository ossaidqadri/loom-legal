import React, { useState } from "react";
import { SettingsForm } from "./settings-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Bell } from "lucide-react";

type SettingsTab =
  | "general"
  | "notifications"
  | "assistant"
  | "privacy"
  | "support";

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");

  const tabs = [
    "general",
    "notifications",
    "assistant",
    "privacy",
    "support",
  ] as const;

  const handleTabKeyDown = (e: React.KeyboardEvent) => {
    const currentIndex = tabs.indexOf(activeTab);

    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault();
        const nextIndex = (currentIndex + 1) % tabs.length;
        setActiveTab(tabs[nextIndex]);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault();
        const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        setActiveTab(tabs[prevIndex]);
        break;
      case "Home":
        e.preventDefault();
        setActiveTab(tabs[0]);
        break;
      case "End":
        e.preventDefault();
        setActiveTab(tabs[tabs.length - 1]);
        break;
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case "general":
        return "General";
      case "notifications":
        return "Notifications";
      case "assistant":
        return "Assistant";
      case "privacy":
        return "Privacy & Security";
      case "support":
        return "Support & Feedback";
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "general":
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Time Format
              </Label>
              <RadioGroup defaultValue="12-hour" className="flex gap-6">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="12-hour" id="12-hour" />
                  <Label
                    htmlFor="12-hour"
                    className="text-base font-normal cursor-pointer"
                  >
                    12-Hour
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="24-hour" id="24-hour" />
                  <Label
                    htmlFor="24-hour"
                    className="text-base font-normal cursor-pointer"
                  >
                    24-Hour
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Startup Behavior
              </Label>
              <div className="flex items-center space-x-2">
                <Checkbox id="startup" defaultChecked />
                <Label
                  htmlFor="startup"
                  className="text-base font-normal cursor-pointer"
                >
                  Open Lexa on system launch
                </Label>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Default Chat View
              </Label>
              <RadioGroup defaultValue="recent-chats" className="space-y-2">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="recent-chats" id="recent-chats" />
                  <Label
                    htmlFor="recent-chats"
                    className="text-base font-normal cursor-pointer"
                  >
                    Show recent chats
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="new-chat" id="new-chat" />
                  <Label
                    htmlFor="new-chat"
                    className="text-base font-normal cursor-pointer"
                  >
                    Start new chat
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Regional Jurisdiction
              </Label>
              <Select>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Regional Jurisdiction" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="us">United States</SelectItem>
                  <SelectItem value="eu">European Union</SelectItem>
                  <SelectItem value="uk">United Kingdom</SelectItem>
                  <SelectItem value="ca">Canada</SelectItem>
                  <SelectItem value="au">Australia</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Keyboard Shortcuts
              </Label>
              <div className="flex items-center space-x-2">
                <Checkbox id="shortcuts" />
                <Label
                  htmlFor="shortcuts"
                  className="text-base font-normal cursor-pointer"
                >
                  Enable keyboard shortcuts
                </Label>
              </div>
            </div>
          </div>
        );
      case "notifications":
        return (
          <div className="space-y-8">
            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Desktop Notifications
              </Label>
              <div className="flex items-center space-x-2">
                <Checkbox id="desktop-notifications" defaultChecked />
                <Label
                  htmlFor="desktop-notifications"
                  className="text-base font-normal cursor-pointer"
                >
                  Enable real-time alerts
                </Label>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Email Summaries
              </Label>
              <RadioGroup defaultValue="daily" className="flex gap-8">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="daily" id="daily" />
                  <Label
                    htmlFor="daily"
                    className="text-base font-normal cursor-pointer"
                  >
                    Daily
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="weekly" id="weekly" />
                  <Label
                    htmlFor="weekly"
                    className="text-base font-normal cursor-pointer"
                  >
                    Weekly
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="never" id="never" />
                  <Label
                    htmlFor="never"
                    className="text-base font-normal cursor-pointer"
                  >
                    Never
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                In-App Alerts
              </Label>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox id="legal-changes" defaultChecked />
                  <Label
                    htmlFor="legal-changes"
                    className="text-base font-normal cursor-pointer"
                  >
                    Legal changes
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="new-features" />
                  <Label
                    htmlFor="new-features"
                    className="text-base font-normal cursor-pointer"
                  >
                    New features
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="chat-reminders" />
                  <Label
                    htmlFor="chat-reminders"
                    className="text-base font-normal cursor-pointer"
                  >
                    Chat reminders
                  </Label>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Sound Notification
              </Label>
              <RadioGroup defaultValue="on-message" className="flex gap-8">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="on-message" id="on-message" />
                  <Label
                    htmlFor="on-message"
                    className="text-base font-normal cursor-pointer"
                  >
                    On message
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="on-mention" id="on-mention" />
                  <Label
                    htmlFor="on-mention"
                    className="text-base font-normal cursor-pointer"
                  >
                    On mention
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="off" id="off" />
                  <Label
                    htmlFor="off"
                    className="text-base font-normal cursor-pointer"
                  >
                    Off
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label
                htmlFor="document-alerts"
                className="text-lg font-medium text-foreground cursor-pointer"
              >
                Receive Document Review Alerts
              </Label>
              <Switch id="document-alerts" />
            </div>
          </div>
        );
      case "assistant":
        return (
          <div className="space-y-8">
            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Response Tone
              </Label>
              <RadioGroup defaultValue="formal" className="flex gap-8">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="formal" id="formal" />
                  <Label
                    htmlFor="formal"
                    className="text-base font-normal cursor-pointer"
                  >
                    Formal
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="friendly" id="friendly" />
                  <Label
                    htmlFor="friendly"
                    className="text-base font-normal cursor-pointer"
                  >
                    Friendly
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="neutral" id="neutral" />
                  <Label
                    htmlFor="neutral"
                    className="text-base font-normal cursor-pointer"
                  >
                    Neutral
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Response Length
              </Label>
              <RadioGroup defaultValue="brief" className="flex gap-8">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="brief" id="brief" />
                  <Label
                    htmlFor="brief"
                    className="text-base font-normal cursor-pointer"
                  >
                    Brief
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="standard" id="standard" />
                  <Label
                    htmlFor="standard"
                    className="text-base font-normal cursor-pointer"
                  >
                    Standard
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="detailed" id="detailed" />
                  <Label
                    htmlFor="detailed"
                    className="text-base font-normal cursor-pointer"
                  >
                    Detailed
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Legal References Frequency
              </Label>
              <RadioGroup defaultValue="always" className="flex gap-8">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="always" id="always" />
                  <Label
                    htmlFor="always"
                    className="text-base font-normal cursor-pointer"
                  >
                    Always
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="on-request" id="on-request" />
                  <Label
                    htmlFor="on-request"
                    className="text-base font-normal cursor-pointer"
                  >
                    On Request
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="never-refs" id="never-refs" />
                  <Label
                    htmlFor="never-refs"
                    className="text-base font-normal cursor-pointer"
                  >
                    Never
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Auto-scroll Chat
              </Label>
              <div className="flex items-center space-x-2">
                <Checkbox id="auto-scroll" defaultChecked />
                <Label
                  htmlFor="auto-scroll"
                  className="text-base font-normal cursor-pointer"
                >
                  Scroll to latest message automatically
                </Label>
              </div>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label
                htmlFor="clarifying-questions"
                className="text-lg font-medium text-foreground cursor-pointer"
              >
                Allow Lexa to Ask Clarifying Questions
              </Label>
              <Switch id="clarifying-questions" defaultChecked />
            </div>
          </div>
        );
      case "privacy":
        return (
          <div className="space-y-8">
            {/* Chat History */}
            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Chat History
              </Label>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox id="save-conversations" defaultChecked />
                  <Label
                    htmlFor="save-conversations"
                    className="text-base font-normal cursor-pointer"
                  >
                    Save conversations
                  </Label>
                </div>
                <RadioGroup className="ml-6 space-y-2">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem
                      value="no-auto-delete"
                      id="no-auto-delete"
                    />
                    <Label
                      htmlFor="no-auto-delete"
                      className="text-base font-normal cursor-pointer"
                    >
                      Keep indefinitely
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem
                      value="auto-delete-30"
                      id="auto-delete-30"
                    />
                    <Label
                      htmlFor="auto-delete-30"
                      className="text-base font-normal cursor-pointer"
                    >
                      Auto-delete after 30 days
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem
                      value="auto-delete-90"
                      id="auto-delete-90"
                    />
                    <Label
                      htmlFor="auto-delete-90"
                      className="text-base font-normal cursor-pointer"
                    >
                      Auto-delete after 90 days
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>

            <Separator />

            {/* Delete Specific Conversations */}
            <div className="space-y-4">
              <div>
                <Label className="text-lg font-medium text-foreground">
                  Delete Specific Conversations
                </Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Select conversations to delete
                </p>
              </div>
              <Card className="max-h-[156px] overflow-y-auto">
                <CardContent className="p-0">
                  <div className="flex items-center justify-between px-4 py-3 border-b">
                    <div className="flex items-center space-x-3">
                      <RadioGroup>
                        <RadioGroupItem
                          value="real-estate"
                          id="real-estate"
                          className="text-neutral-400"
                        />
                      </RadioGroup>
                      <Label
                        htmlFor="real-estate"
                        className="text-sm font-medium cursor-pointer"
                      >
                        Real Estate research...
                      </Label>
                    </div>
                    <Checkbox id="delete-real-estate" defaultChecked />
                  </div>
                  <div className="flex items-center justify-between px-4 py-3 border-b">
                    <div className="flex items-center space-x-3">
                      <RadioGroup>
                        <RadioGroupItem
                          value="contract-draft"
                          id="contract-draft"
                          className="text-neutral-400"
                        />
                      </RadioGroup>
                      <Label
                        htmlFor="contract-draft"
                        className="text-sm font-medium cursor-pointer"
                      >
                        Contract draft
                      </Label>
                    </div>
                    <Checkbox id="delete-contract" />
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center space-x-3">
                      <RadioGroup>
                        <RadioGroupItem
                          value="legal-info"
                          id="legal-info"
                          className="text-neutral-400"
                        />
                      </RadioGroup>
                      <Label
                        htmlFor="legal-info"
                        className="text-sm font-medium cursor-pointer"
                      >
                        Legal information...
                      </Label>
                    </div>
                    <Checkbox id="delete-legal" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Separator />

            {/* Clear All History */}
            <div className="space-y-3">
              <Label className="text-lg font-medium text-foreground">
                Clear All History
              </Label>
              <Button variant="outline" size="sm" className="font-semibold">
                Clear all
              </Button>
            </div>

            <Separator />

            {/* Export My Data */}
            <div className="space-y-3">
              <Label className="text-lg font-medium text-foreground">
                Export My Data
              </Label>
              <Button variant="outline" size="sm" className="font-semibold">
                Export
              </Button>
            </div>

            <Separator />

            {/* Two-Factor Authentication */}
            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Two-Factor Authentication
              </Label>
              <RadioGroup defaultValue="2fa-email" className="flex gap-8">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="2fa-email" id="2fa-email" />
                  <Label
                    htmlFor="2fa-email"
                    className="text-base font-normal cursor-pointer"
                  >
                    Email
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="2fa-sms" id="2fa-sms" />
                  <Label
                    htmlFor="2fa-sms"
                    className="text-base font-normal cursor-pointer"
                  >
                    SMS
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="2fa-off" id="2fa-off" />
                  <Label
                    htmlFor="2fa-off"
                    className="text-base font-normal cursor-pointer"
                  >
                    Off
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            {/* Enable Session Timeout */}
            <div className="space-y-4">
              <Label className="text-lg font-medium text-foreground">
                Enable Session Timeout
              </Label>
              <div className="flex items-center space-x-2 mb-2">
                <Checkbox id="session-timeout" defaultChecked />
                <Label
                  htmlFor="session-timeout"
                  className="text-base font-normal cursor-pointer"
                >
                  Log out after inactivity
                </Label>
              </div>
              <div className="ml-6">
                <Label className="text-sm font-medium text-muted-foreground mb-2">
                  Set time
                </Label>
                <Select disabled>
                  <SelectTrigger className="w-32 opacity-30">
                    <SelectValue placeholder="15 min" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 min</SelectItem>
                    <SelectItem value="30">30 min</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );
      case "support":
        return (
          <div className="space-y-8">
            <div className="space-y-6">
              <Label className="text-xl font-medium text-foreground">
                Help & Support
              </Label>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start h-12">
                  Contact Support Team
                </Button>
                <Button variant="outline" className="w-full justify-start h-12">
                  View Documentation
                </Button>
                <Button variant="outline" className="w-full justify-start h-12">
                  Report a Bug
                </Button>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="px-6 py-4 border-b border-neutral-200 flex-shrink-0">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-[28px] font-bold text-black mb-1">Settings</h1>
            <p className="text-[18px] font-medium text-[#727272]">
              Manage preferences, assistant behavior, and accessibility options
              in one place.
            </p>
          </div>
          {/* Notification Button */}
          <Button
            variant="outline"
            size="icon"
            className="w-12 h-12 border-[#d8d8d8]"
          >
            <Bell className="w-5 h-5 text-neutral-600" />
          </Button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Settings Sidebar */}
        <div className="w-[252px] p-6 flex-shrink-0">
          <p className="text-[14px] font-medium text-[#727272] mb-4">
            Customize how Lexa behaves on your device with flexible and useful
            preferences.
          </p>

          <Card className="bg-white rounded-md shadow-[0px_2px_8px_0px_rgba(0,0,0,0.15)]">
            <div role="tablist" aria-label="Settings categories">
              <button
                role="tab"
                aria-selected={activeTab === "general"}
                aria-controls="general-panel"
                id="general-tab"
                tabIndex={activeTab === "general" ? 0 : -1}
                onClick={() => setActiveTab("general")}
                onKeyDown={handleTabKeyDown}
                className={`w-full text-left p-3 rounded-t-md transition-colors ${
                  activeTab === "general"
                    ? "bg-neutral-100"
                    : "bg-white hover:bg-neutral-50"
                }`}
              >
                <span
                  className={`text-[14px] font-medium ${
                    activeTab === "general"
                      ? "text-[#474646]"
                      : "text-[#727272]"
                  }`}
                >
                  General
                </span>
              </button>
              <CardContent className="p-0">
                <button
                  role="tab"
                  aria-selected={activeTab === "notifications"}
                  aria-controls="notifications-panel"
                  id="notifications-tab"
                  tabIndex={activeTab === "notifications" ? 0 : -1}
                  onClick={() => setActiveTab("notifications")}
                  onKeyDown={handleTabKeyDown}
                  className={`w-full text-left p-3 border-b border-neutral-100 transition-colors ${
                    activeTab === "notifications"
                      ? "bg-neutral-100"
                      : "bg-white hover:bg-neutral-50"
                  }`}
                >
                  <span
                    className={`text-[14px] font-medium ${
                      activeTab === "notifications"
                        ? "text-[#474646]"
                        : "text-[#727272]"
                    }`}
                  >
                    Notifications
                  </span>
                </button>
                <button
                  role="tab"
                  aria-selected={activeTab === "assistant"}
                  aria-controls="assistant-panel"
                  id="assistant-tab"
                  tabIndex={activeTab === "assistant" ? 0 : -1}
                  onClick={() => setActiveTab("assistant")}
                  onKeyDown={handleTabKeyDown}
                  className={`w-full text-left p-3 border-b border-neutral-100 transition-colors ${
                    activeTab === "assistant"
                      ? "bg-neutral-100"
                      : "bg-white hover:bg-neutral-50"
                  }`}
                >
                  <span
                    className={`text-[14px] font-medium ${
                      activeTab === "assistant"
                        ? "text-[#474646]"
                        : "text-[#727272]"
                    }`}
                  >
                    Assistant
                  </span>
                </button>
                <button
                  role="tab"
                  aria-selected={activeTab === "privacy"}
                  aria-controls="privacy-panel"
                  id="privacy-tab"
                  tabIndex={activeTab === "privacy" ? 0 : -1}
                  onClick={() => setActiveTab("privacy")}
                  onKeyDown={handleTabKeyDown}
                  className={`w-full text-left p-3 border-b border-neutral-100 transition-colors ${
                    activeTab === "privacy"
                      ? "bg-neutral-100"
                      : "bg-white hover:bg-neutral-50"
                  }`}
                >
                  <span
                    className={`text-[14px] font-medium ${
                      activeTab === "privacy"
                        ? "text-[#474646]"
                        : "text-[#727272]"
                    }`}
                  >
                    Privacy & Security
                  </span>
                </button>
                <button
                  role="tab"
                  aria-selected={activeTab === "support"}
                  aria-controls="support-panel"
                  id="support-tab"
                  tabIndex={activeTab === "support" ? 0 : -1}
                  onClick={() => setActiveTab("support")}
                  onKeyDown={handleTabKeyDown}
                  className={`w-full text-left p-3 transition-colors ${
                    activeTab === "support"
                      ? "bg-neutral-100"
                      : "bg-white hover:bg-neutral-50"
                  }`}
                >
                  <span
                    className={`text-[14px] font-medium ${
                      activeTab === "support"
                        ? "text-[#474646]"
                        : "text-[#727272]"
                    }`}
                  >
                    Support & Feedback
                  </span>
                </button>
              </CardContent>
            </div>
          </Card>
        </div>

        {/* Settings Content */}
        <div className="flex-1 p-4">
          <Card className="bg-white rounded-md shadow-[0px_2px_8px_0px_rgba(0,0,0,0.15)] h-full">
            <CardContent
              className="p-4 h-full flex flex-col"
              role="tabpanel"
              id={`${activeTab}-panel`}
              aria-labelledby={`${activeTab}-tab`}
              tabIndex={0}
            >
              <h2 className="text-xl font-bold text-foreground mb-4">
                {getTabTitle()}
              </h2>
              <div className="flex-1 overflow-y-auto pr-2">
                {renderTabContent()}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
