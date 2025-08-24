import { useStore } from '@nanostores/react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { 
  Settings,
  Bell,
  Palette,
  Plug,
  Database,
  Shield,
  User,
  X,
  Play
} from "lucide-react";
import { 
  $settingsDialogState, 
  $settingsState, 
  closeSettingsDialog, 
  setActiveSection, 
  updateSettings,
  type SettingsSection 
} from "@/state/settings-dialog";

const settingsSections = [
  { id: 'general' as SettingsSection, label: 'General', icon: Settings },
  { id: 'notifications' as SettingsSection, label: 'Notifications', icon: Bell },
  { id: 'personalization' as SettingsSection, label: 'Personalization', icon: Palette },
  { id: 'connected-apps' as SettingsSection, label: 'Connected apps', icon: Plug },
  { id: 'data-controls' as SettingsSection, label: 'Data controls', icon: Database },
  { id: 'security' as SettingsSection, label: 'Security', icon: Shield },
  { id: 'account' as SettingsSection, label: 'Account', icon: User },
];

function GeneralSettings() {
  const settings = useStore($settingsState);

  return (
    <div className="space-y-6 p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="theme" className="text-sm font-medium">Theme</Label>
          <Select 
            value={settings.theme} 
            onValueChange={(value: 'system' | 'light' | 'dark') => updateSettings({ theme: value })}
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="system">System</SelectItem>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="dark">Dark</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="accent-color" className="text-sm font-medium">Accent color</Label>
          <Select 
            value={settings.accentColor} 
            onValueChange={(value: 'blue' | 'green' | 'red' | 'purple' | 'orange') => updateSettings({ accentColor: value })}
          >
            <SelectTrigger className="w-32">
              <SelectValue>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${settings.accentColor === 'blue' ? 'bg-blue-500' : settings.accentColor === 'green' ? 'bg-green-500' : settings.accentColor === 'red' ? 'bg-red-500' : settings.accentColor === 'purple' ? 'bg-purple-500' : 'bg-orange-500'}`} />
                  <span className="capitalize">{settings.accentColor}</span>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="blue">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  Blue
                </div>
              </SelectItem>
              <SelectItem value="green">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  Green
                </div>
              </SelectItem>
              <SelectItem value="red">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  Red
                </div>
              </SelectItem>
              <SelectItem value="purple">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-purple-500" />
                  Purple
                </div>
              </SelectItem>
              <SelectItem value="orange">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-orange-500" />
                  Orange
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="language" className="text-sm font-medium">Language</Label>
          <Select 
            value={settings.language} 
            onValueChange={(value) => updateSettings({ language: value })}
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto-detect">Auto-detect</SelectItem>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="es">Spanish</SelectItem>
              <SelectItem value="fr">French</SelectItem>
              <SelectItem value="de">German</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="spoken-language" className="text-sm font-medium">Spoken language</Label>
            <p className="text-xs text-muted-foreground mt-1">
              For best results, select the language you mainly speak. If it's not listed, it may still be supported via auto-detection.
            </p>
          </div>
          <Select 
            value={settings.spokenLanguage} 
            onValueChange={(value) => updateSettings({ spokenLanguage: value })}
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto-detect">Auto-detect</SelectItem>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="es">Spanish</SelectItem>
              <SelectItem value="fr">French</SelectItem>
              <SelectItem value="de">German</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Label htmlFor="voice" className="text-sm font-medium">Voice</Label>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
              <Play className="h-3 w-3" />
            </Button>
          </div>
          <Select 
            value={settings.voice} 
            onValueChange={(value: 'arbor' | 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer') => updateSettings({ voice: value })}
          >
            <SelectTrigger className="w-32">
              <SelectValue>
                <span className="capitalize">{settings.voice}</span>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="arbor">Arbor</SelectItem>
              <SelectItem value="alloy">Alloy</SelectItem>
              <SelectItem value="echo">Echo</SelectItem>
              <SelectItem value="fable">Fable</SelectItem>
              <SelectItem value="onyx">Onyx</SelectItem>
              <SelectItem value="nova">Nova</SelectItem>
              <SelectItem value="shimmer">Shimmer</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="follow-up" className="text-sm font-medium">Show follow up suggestions in chats</Label>
          <Switch 
            id="follow-up"
            checked={settings.followUpSuggestions}
            onCheckedChange={(checked) => updateSettings({ followUpSuggestions: checked })}
          />
        </div>
      </div>
    </div>
  );
}

function PlaceholderSection({ title }: { title: string }) {
  return (
    <div className="space-y-6 p-6">
      <div className="text-center text-muted-foreground">
        <p>{title} settings coming soon...</p>
      </div>
    </div>
  );
}

export function SettingsDialog() {
  const dialogState = useStore($settingsDialogState);
  const activeSection = settingsSections.find(s => s.id === dialogState.activeSection);

  const renderContent = () => {
    switch (dialogState.activeSection) {
      case 'general':
        return <GeneralSettings />;
      case 'notifications':
        return <PlaceholderSection title="Notifications" />;
      case 'personalization':
        return <PlaceholderSection title="Personalization" />;
      case 'connected-apps':
        return <PlaceholderSection title="Connected apps" />;
      case 'data-controls':
        return <PlaceholderSection title="Data controls" />;
      case 'security':
        return <PlaceholderSection title="Security" />;
      case 'account':
        return <PlaceholderSection title="Account" />;
      default:
        return <GeneralSettings />;
    }
  };

  return (
    <Dialog open={dialogState.isOpen} onOpenChange={closeSettingsDialog}>
      <DialogContent className="max-w-4xl h-[600px] p-0">
        <div className="flex h-full">
          {/* Sidebar */}
          <div className="w-80 bg-muted/30 border-r">
            <DialogHeader className="p-4 pb-2">
              <div className="flex items-center justify-between">
                <DialogTitle className="text-lg font-semibold">Settings</DialogTitle>
                <DialogClose asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <X className="h-4 w-4" />
                  </Button>
                </DialogClose>
              </div>
            </DialogHeader>
            <nav className="p-2">
              {settingsSections.map((section) => {
                const Icon = section.icon;
                return (
                  <Button
                    key={section.id}
                    variant={dialogState.activeSection === section.id ? "secondary" : "ghost"}
                    className="w-full justify-start mb-1 h-10"
                    onClick={() => setActiveSection(section.id)}
                  >
                    <Icon className="mr-3 h-4 w-4" />
                    {section.label}
                  </Button>
                );
              })}
            </nav>
          </div>
          
          {/* Main content */}
          <div className="flex-1 flex flex-col">
            <div className="p-6 pb-2 border-b">
              <h2 className="text-xl font-semibold">{activeSection?.label}</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderContent()}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
