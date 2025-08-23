import React, { useState } from 'react';
import { SettingsForm } from './SettingsForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Bell } from 'lucide-react';
import { SettingsAppSidebar } from "./SettingsAppSidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

type SettingsTab = 'general' | 'notifications' | 'assistant' | 'privacy' | 'support';

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');

  const getTabTitle = () => {
    switch (activeTab) {
      case 'general': return 'General';
      case 'notifications': return 'Notifications';
      case 'assistant': return 'Assistant';
      case 'privacy': return 'Privacy & Security';
      case 'support': return 'Support & Feedback';
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-medium text-foreground mb-2">Time Format</h3>
              <div className="flex gap-6">
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="12-hour" className="w-4 h-4" defaultChecked />
                  <label htmlFor="12-hour" className="text-sm text-foreground">12-Hour</label>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="24-hour" className="w-4 h-4" />
                  <label htmlFor="24-hour" className="text-sm text-foreground">24-Hour</label>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-base font-medium text-foreground mb-2">Startup Behavior</h3>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="startup" className="w-4 h-4" defaultChecked />
                <label htmlFor="startup" className="text-sm text-foreground">Open Lexa on system launch</label>
              </div>
            </div>
            
            <div>
              <h3 className="text-base font-medium text-foreground mb-2">Default Chat View</h3>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="recent-chats" className="w-4 h-4" defaultChecked />
                  <label htmlFor="recent-chats" className="text-sm text-foreground">Show recent chats</label>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="new-chat" className="w-4 h-4" />
                  <label htmlFor="new-chat" className="text-sm text-foreground">Start new chat</label>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-base font-medium text-foreground mb-2">Regional Jurisdiction</h3>
              <select className="w-full p-2 border border-input rounded-md text-sm text-muted-foreground bg-background">
                <option>Select Regional Jurisdiction</option>
              </select>
            </div>
            
            <div>
              <h3 className="text-base font-medium text-foreground mb-2">Enable Keyboard Shortcuts</h3>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="shortcuts" className="w-4 h-4" />
                <label htmlFor="shortcuts" className="text-sm text-foreground">Enable shortcuts</label>
              </div>
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="space-y-6">
            {/* Desktop Notifications */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-3">Desktop Notifications</h3>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="desktop-notifications" className="w-4 h-4 rounded border border-gray-400" defaultChecked />
                <label htmlFor="desktop-notifications" className="text-base font-normal text-foreground">Enable real-time alerts</label>
              </div>
            </div>

            {/* Email Summaries */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-3">Email Summaries</h3>
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-3">
                  <input type="radio" name="email-summaries" id="daily" className="w-4 h-4 rounded border border-gray-400" defaultChecked />
                  <label htmlFor="daily" className="text-base font-normal text-foreground">Daily</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="radio" name="email-summaries" id="weekly" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="weekly" className="text-base font-normal text-foreground">Weekly</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="radio" name="email-summaries" id="never" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="never" className="text-base font-normal text-foreground">Never</label>
                </div>
              </div>
            </div>

            {/* In-App Alerts */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-3">In-App Alerts</h3>
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="legal-changes" className="w-4 h-4 rounded border border-gray-400" defaultChecked />
                  <label htmlFor="legal-changes" className="text-base font-normal text-foreground">Legal changes</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="new-features" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="new-features" className="text-base font-normal text-foreground">New features</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="chat-reminders" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="chat-reminders" className="text-base font-normal text-foreground">Chat reminders</label>
                </div>
              </div>
            </div>

            {/* Sound Notification */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-3">Sound Notification</h3>
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-3">
                  <input type="radio" name="sound-notification" id="on-message" className="w-4 h-4 rounded border border-gray-400" defaultChecked />
                  <label htmlFor="on-message" className="text-base font-normal text-foreground">On message</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="radio" name="sound-notification" id="on-mention" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="on-mention" className="text-base font-normal text-foreground">On mention</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="radio" name="sound-notification" id="off" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="off" className="text-base font-normal text-foreground">Off</label>
                </div>
              </div>
            </div>

            {/* Receive Document Review Alerts */}
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-foreground">Receive Document Review Alerts</h3>
                <div className="relative inline-flex h-6 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-gray-200 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2">
                  <span className="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out translate-x-0"></span>
                </div>
              </div>
            </div>
          </div>
        );
      case 'assistant':
        return (
          <div className="space-y-6">
            {/* Response Tone */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-3">Response Tone</h3>
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="formal" className="w-4 h-4 rounded border border-gray-400" defaultChecked />
                  <label htmlFor="formal" className="text-base font-normal text-foreground">Formal</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="friendly" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="friendly" className="text-base font-normal text-foreground">Friendly</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="neutral" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="neutral" className="text-base font-normal text-foreground">Neutral</label>
                </div>
              </div>
            </div>

            {/* Show Legal References - Response Length */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-3">Show Legal References</h3>
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="brief" className="w-4 h-4 rounded border border-gray-400" defaultChecked />
                  <label htmlFor="brief" className="text-base font-normal text-foreground">Brief</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="standard" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="standard" className="text-base font-normal text-foreground">Standard</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="detailed" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="detailed" className="text-base font-normal text-foreground">Detailed</label>
                </div>
              </div>
            </div>

            {/* Show Legal References - Frequency */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-3">Show Legal References</h3>
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="always" className="w-4 h-4 rounded border border-gray-400" defaultChecked />
                  <label htmlFor="always" className="text-base font-normal text-foreground">Always</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="on-request" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="on-request" className="text-base font-normal text-foreground">On Request</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="never-refs" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="never-refs" className="text-base font-normal text-foreground">Never</label>
                </div>
              </div>
            </div>

            {/* Auto-scroll Chat */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-3">Auto-scroll Chat</h3>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="auto-scroll" className="w-4 h-4 rounded border border-gray-400" defaultChecked />
                <label htmlFor="auto-scroll" className="text-base font-normal text-foreground">Scroll to latest message automatically</label>
              </div>
            </div>

            {/* Allow Lexa to Ask Clarifying Questions */}
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-foreground">Allow Lexa to Ask Clarifying Questions</h3>
                <div className="relative inline-flex h-6 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-gray-800 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2">
                  <span className="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out translate-x-6"></span>
                </div>
              </div>
            </div>
          </div>
        );
      case 'privacy':
        return (
          <div className="space-y-6">
            {/* Chat History */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-4">Chat History</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="save-conversations" className="w-4 h-4 rounded border border-gray-400" defaultChecked />
                  <label htmlFor="save-conversations" className="text-base font-normal text-foreground">Save conversations</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="auto-delete-30" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="auto-delete-30" className="text-base font-normal text-foreground">Auto-delete after 30 days</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="auto-delete-90" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="auto-delete-90" className="text-base font-normal text-foreground">Auto-delete after 90 days</label>
                </div>
              </div>
            </div>

            {/* Delete Specific Conversations */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-2">Delete Specific Conversations</h3>
              <p className="text-xs font-medium text-muted-foreground mb-3">Delete selected conversations</p>
              <div className="border border-[#d8d8d8] rounded-md bg-white max-h-[156px] overflow-y-auto">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[#d8d8d8]">
                  <div className="flex items-center gap-3">
                    <input type="radio" name="conversation-select" id="real-estate" className="w-4 h-4 text-gray-400" />
                    <label htmlFor="real-estate" className="text-sm font-medium text-foreground">Real Estate research...</label>
                  </div>
                  <input type="checkbox" id="delete-real-estate" className="w-4 h-4 rounded border border-gray-400" defaultChecked />
                </div>
                <div className="flex items-center justify-between px-4 py-3 border-b border-[#d8d8d8]">
                  <div className="flex items-center gap-3">
                    <input type="radio" name="conversation-select" id="contract-draft" className="w-4 h-4 text-gray-400" />
                    <label htmlFor="contract-draft" className="text-sm font-medium text-foreground">Contract draft</label>
                  </div>
                  <input type="checkbox" id="delete-contract" className="w-4 h-4 rounded border border-gray-300" />
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-3">
                    <input type="radio" name="conversation-select" id="legal-info" className="w-4 h-4 text-gray-400" />
                    <label htmlFor="legal-info" className="text-sm font-medium text-foreground">Legal information...</label>
                  </div>
                  <input type="checkbox" id="delete-legal" className="w-4 h-4 rounded border border-gray-300" />
                </div>
              </div>
            </div>

            {/* Clear All History */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-3">Clear All History</h3>
              <Button variant="outline" className="px-10 py-3 text-xs font-semibold text-muted-foreground border-2 border-border rounded-md hover:bg-accent">
                Clear all
              </Button>
            </div>

            {/* Export My Data */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-3">Export My Data</h3>
              <Button variant="outline" className="px-10 py-3 text-xs font-semibold text-muted-foreground border-2 border-border rounded-md hover:bg-accent">
                Export
              </Button>
            </div>

            {/* Two-Factor Authentication */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-4">Two-Factor Authentication</h3>
              <div className="flex items-center gap-8">
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="2fa-email" className="w-4 h-4 rounded border border-gray-400" defaultChecked />
                  <label htmlFor="2fa-email" className="text-base font-normal text-foreground">Email</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="2fa-sms" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="2fa-sms" className="text-base font-normal text-foreground">SMS</label>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="2fa-off" className="w-4 h-4 rounded border border-gray-300" />
                  <label htmlFor="2fa-off" className="text-base font-normal text-foreground">Off</label>
                </div>
              </div>
            </div>

            {/* Enable Session Timeout */}
            <div>
              <h3 className="text-lg font-medium text-foreground mb-4">Enable Session Timeout</h3>
              <div className="flex items-center gap-3 mb-2">
                <input type="checkbox" id="session-timeout" className="w-4 h-4 rounded border border-gray-400" defaultChecked />
                <label htmlFor="session-timeout" className="text-base font-normal text-foreground">Log out after inactivity</label>
              </div>
              <div className="ml-7">
                <p className="text-sm font-medium text-muted-foreground mb-2">Set time</p>
                <select className="w-32 p-2 border border-input rounded-md text-sm text-muted-foreground bg-background opacity-30">
                  <option>Inter</option>
                </select>
              </div>
            </div>
          </div>
        );
      case 'support':
        return (
          <div className="space-y-8">
            <div>
              <h3 className="text-[20px] font-medium text-black mb-4">Help & Support</h3>
              <div className="space-y-4">
                <Button variant="outline" className="justify-start">
                  Contact Support Team
                </Button>
                <Button variant="outline" className="justify-start">
                  View Documentation
                </Button>
                <Button variant="outline" className="justify-start">
                  Report a Bug
                </Button>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
        } as React.CSSProperties
      }
    >
      <SettingsAppSidebar variant="inset" />
      <SidebarInset className="overflow-hidden">
        <div className="flex flex-col h-screen bg-white">

            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-[28px] font-bold text-black mb-1">Settings</h1>
                  <p className="text-[18px] font-medium text-[#727272]">Manage preferences, assistant behavior, and accessibility options in one place.</p>
                </div>
                {/* Notification Button */}
                <Button variant="outline" size="icon" className="w-12 h-12 border-[#d8d8d8]">
                  <Bell className="w-5 h-5 text-gray-600" />
                </Button>
              </div>
            </div>

            {/* Content Area */}
            <div className="flex flex-1 overflow-hidden">
              {/* Settings Sidebar */}
              <div className="w-[252px] p-6 flex-shrink-0">
                <p className="text-[14px] font-medium text-[#727272] mb-4">Customize how Lexa behaves on your device with flexible and useful preferences.</p>
                
                <Card className="bg-white rounded-md shadow-[0px_2px_8px_0px_rgba(0,0,0,0.15)]">
                  <button 
                    onClick={() => setActiveTab('general')}
                    className={`w-full text-left p-3 rounded-t-md transition-colors ${
                      activeTab === 'general' ? 'bg-gray-100' : 'bg-white hover:bg-gray-50'
                    }`}
                  >
                    <span className={`text-[14px] font-medium ${
                      activeTab === 'general' ? 'text-[#474646]' : 'text-[#727272]'
                    }`}>General</span>
                  </button>
                  <CardContent className="p-0">
                    <button 
                      onClick={() => setActiveTab('notifications')}
                      className={`w-full text-left p-3 border-b border-gray-100 transition-colors ${
                        activeTab === 'notifications' ? 'bg-gray-100' : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      <span className={`text-[14px] font-medium ${
                        activeTab === 'notifications' ? 'text-[#474646]' : 'text-[#727272]'
                      }`}>Notifications</span>
                    </button>
                    <button 
                      onClick={() => setActiveTab('assistant')}
                      className={`w-full text-left p-3 border-b border-gray-100 transition-colors ${
                        activeTab === 'assistant' ? 'bg-gray-100' : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      <span className={`text-[14px] font-medium ${
                        activeTab === 'assistant' ? 'text-[#474646]' : 'text-[#727272]'
                      }`}>Assistant</span>
                    </button>
                    <button 
                      onClick={() => setActiveTab('privacy')}
                      className={`w-full text-left p-3 border-b border-gray-100 transition-colors ${
                        activeTab === 'privacy' ? 'bg-gray-100' : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      <span className={`text-[14px] font-medium ${
                        activeTab === 'privacy' ? 'text-[#474646]' : 'text-[#727272]'
                      }`}>Privacy & Security</span>
                    </button>
                    <button 
                      onClick={() => setActiveTab('support')}
                      className={`w-full text-left p-3 transition-colors ${
                        activeTab === 'support' ? 'bg-gray-100' : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      <span className={`text-[14px] font-medium ${
                        activeTab === 'support' ? 'text-[#474646]' : 'text-[#727272]'
                      }`}>Support & Feedback</span>
                    </button>
                  </CardContent>
                </Card>
              </div>

              {/* Settings Content */}
              <div className="flex-1 p-4">
                <Card className="bg-white rounded-md shadow-[0px_2px_8px_0px_rgba(0,0,0,0.15)] h-full">
                  <CardContent className="p-4 h-full flex flex-col">
                    <h2 className="text-xl font-bold text-foreground mb-4">{getTabTitle()}</h2>
                    <div className="flex-1 overflow-y-auto pr-2">
                      {renderTabContent()}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}