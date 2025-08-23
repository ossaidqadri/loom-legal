import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { 
  Bell,
  Edit,
  Save
} from 'lucide-react';

type AccountTab = 'profile' | 'security' | 'billing' | 'data';

export function AccountsPage() {
  const [activeTab, setActiveTab] = useState<AccountTab>('profile');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-2 p-3 bg-neutral-200 h-full">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-[24px] font-bold text-black">Profile Information</h2>
              <div className="flex gap-3">
                <Button variant="secondary" size="sm" className="bg-black/50 text-white hover:bg-black/70">
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
                <Button variant="outline" size="sm" className="bg-black text-white hover:bg-black/90">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              </div>
            </div>
            <div className="border-t border-gray-200 mb-2" />
            
            <div className="grid grid-cols-3 gap-3 mb-2">
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">First Name</Label>
                <div className="text-lg text-black">Rabeet</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">Last Name</Label>
                <div className="text-lg text-black">Ali</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">Date of Birth</Label>
                <div className="text-lg text-black">12-09-1996</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-2">
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">Email Address</Label>
                <div className="text-lg text-black">rabeetali@gmail.com</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">Phone Number</Label>
                <div className="text-lg text-black">+92-323-6767943</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">Job Role</Label>
                <div className="text-lg text-black">Legal Consultant</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-2">
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">
                  Organization Name <span className="italic">(if applicable)</span>
                </Label>
                <div className="text-lg text-black">Lexa AI</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">Email Status</Label>
                <div className="text-lg text-black">Verified</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">Language Preference</Label>
                <div className="text-lg text-black">English</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-2">
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">Country / Region</Label>
                <div className="text-lg text-black">Pakistan</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">City / Province / State</Label>
                <div className="text-lg text-black">Karachi, Sindh</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground text-sm">Postal Code</Label>
                <div className="text-lg text-black">75800</div>
              </div>
            </div>

            <Card className="border border-gray-300 rounded-md bg-neutral-200">
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg text-black font-medium">Deleting Account</h3>
                    <p className="text-muted-foreground text-sm">Account will be deleted permanently after 30 days.</p>
                  </div>
                  <Button variant="destructive" size="sm" className="bg-red-600 hover:bg-red-700">
                    Delete Account
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-2 p-3 bg-neutral-200 h-full">
            <h2 className="text-[24px] font-bold text-black mb-2">Login & Security</h2>
            <div className="border-t border-gray-200 mb-2" />

            <div className="space-y-1">
              {[
                { title: 'Change Password', desc: 'Your current password was last updated 2 months ago.' },
                { title: 'Two-Factor Authentication', desc: 'Two-factor authentication is currently enabled via email.' },
                { title: 'Security Question', desc: 'Security question is currently enabled.' },
                { title: 'Login Activity Logs', desc: 'View recent sign-ins and access history.' },
                { title: 'Trusted Devices', desc: 'You have 3 trusted devices linked to your account.' },
                { title: 'Set Auto-Logout Time', desc: 'Auto-logout is set to 15 minutes of inactivity.' }
              ].map((item, index) => (
                <div key={index} className="flex justify-between items-center py-1 border-b border-gray-100 last:border-b-0">
                  <div>
                    <h3 className="text-lg font-medium text-black">{item.title}</h3>
                    <p className="text-muted-foreground text-sm">{item.desc}</p>
                  </div>
                  <Button variant="outline" size="sm" className="bg-black text-white hover:bg-black/90">
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                </div>
              ))}
            </div>
          </div>
        );

      case 'billing':
        return (
          <div className="space-y-2 p-3 bg-neutral-200 h-full">
            <h2 className="text-[24px] font-bold text-black mb-2">Subscription & Billing</h2>
            <div className="border-t border-gray-200 mb-2" />

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-medium text-black">Current Plan</h3>
                  <p className="text-muted-foreground text-sm">You're currently on the 'Starter' Individual Plan—ideal for professionals needing full access to Lexa.</p>
                </div>
                <Button variant="outline" className="bg-black text-white hover:bg-black/90">
                  Change Plan
                </Button>
              </div>

              <div className="flex justify-between items-center py-1 border-t border-gray-200">
                <div>
                  <h3 className="text-lg font-medium text-black">Billing Cycle</h3>
                  <p className="text-muted-foreground text-sm">Your billing is set to Monthly with automatic renewal.</p>
                  <div className="flex items-center mt-2">
                    <span className="text-sm text-black">Annual Billing</span>
                    <div className="w-8 h-4 bg-gray-300 rounded-full mx-2 relative">
                      <div className="w-3 h-3 bg-black rounded-full absolute top-0.5 left-0.5"></div>
                    </div>
                  </div>
                </div>
                <Button variant="outline" className="bg-black text-white hover:bg-black/90">
                  Manage Billing
                </Button>
              </div>

              <div className="flex justify-between items-center py-1 border-t border-gray-200">
                <div>
                  <h3 className="text-lg font-medium text-black">Payment Method</h3>
                  <p className="text-muted-foreground text-sm">
                    Your payment method is a Visa ending with digits <strong>7382</strong>, expiring <strong>11/26</strong>
                  </p>
                </div>
                <Button variant="outline" className="bg-black text-white hover:bg-black/90">
                  Update Method
                </Button>
              </div>
            </div>
          </div>
        );

      case 'data':
        return (
          <div className="space-y-2 p-3 bg-neutral-200 h-full">
            <h2 className="text-[24px] font-bold text-black mb-2">Data & Activity</h2>
            <div className="border-t border-gray-200 mb-2" />

            <div className="space-y-1">
              {[
                { title: 'Export All Data', desc: 'Download your full account data in a single file.', action: 'Export' },
                { title: 'View Chat History', desc: 'Review or delete past conversations stored on your account.', action: 'View' },
                { title: 'Activity Log', desc: 'See a list of recent actions and logins.', action: 'View' },
                { title: 'Consent Log', desc: 'View your privacy and data consent history.', action: 'View' }
              ].map((item, index) => (
                <div key={index} className="flex justify-between items-center py-1 border-b border-gray-100 last:border-b-0">
                  <div>
                    <h3 className="text-lg font-medium text-black">{item.title}</h3>
                    <p className="text-muted-foreground text-sm">{item.desc}</p>
                  </div>
                  <Button variant="outline" className="bg-black text-white hover:bg-black/90">
                    {item.action}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-neutral-200">
      {/* Header */}
      <div className="flex justify-between items-start p-4 border-b border-gray-200 bg-neutral-200">
        <div>
          <h1 className="text-[28px] font-bold text-black mb-1">Accounts</h1>
          <p className="text-muted-foreground text-base">Manage your account details, security, subscription, and data in one place.</p>
        </div>
        <Button variant="outline" size="icon" className="border-gray-300 bg-neutral-200">
          <Bell className="w-5 h-5 text-muted-foreground" />
        </Button>
      </div>

      <div className="flex flex-1 bg-neutral-200">
        {/* Left Profile Card & Navigation */}
        <div className="w-[285px] p-4 space-y-3">
          <p className="text-muted-foreground text-sm">View and update your personal details, contact info, and organization profile with ease.</p>
          
          {/* Profile Card */}
          <Card className="bg-neutral-200 rounded-md shadow-[0px_2px_8px_0px_rgba(0,0,0,0.15)]">
            <div className="relative">
              <div className="h-[60px] bg-gradient-to-r from-blue-500 to-purple-600 rounded-t-md"></div>
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2">
                <Avatar className="w-16 h-16 border-2 border-white">
                  <AvatarImage src="/api/placeholder/100/100" />
                  <AvatarFallback>RA</AvatarFallback>
                </Avatar>
              </div>
            </div>
            <div className="pt-10 pb-2 px-4 text-center">
              <h3 className="text-base font-medium text-black">Rabeet Ali</h3>
              <p className="text-xs text-muted-foreground">Lexa AI | Legal Consultant | Pakistan</p>
            </div>
            <div className="px-4 pb-1">
              <span className="text-xs text-muted-foreground">Edit</span>
            </div>
          </Card>

          {/* Tab Navigation */}
          <Card className="bg-neutral-200 rounded-md shadow-[0px_2px_8px_0px_rgba(0,0,0,0.15)]">
            <div className="p-0">
              {[
                { id: 'profile', label: 'Profile Information' },
                { id: 'security', label: 'Login & Security' },
                { id: 'billing', label: 'Subscription & Billing' },
                { id: 'data', label: 'Data & Activity' }
              ].map((tab, index) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as AccountTab)}
                  className={`w-full text-left p-3 text-sm font-medium transition-colors ${
                    index === 0 ? 'rounded-t-md' : ''
                  } ${
                    index === 3 ? 'rounded-b-md' : 'border-b border-gray-100'
                  } ${
                    activeTab === tab.id 
                      ? 'bg-white text-black' 
                      : 'bg-neutral-200 text-muted-foreground hover:bg-white hover:bg-opacity-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4">
          <Card className="bg-neutral-200 rounded-md shadow-[0px_2px_8px_0px_rgba(0,0,0,0.15)] h-full">
            <CardContent className="p-0 h-full overflow-y-auto">
              {renderTabContent()}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}