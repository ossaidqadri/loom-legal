import * as React from 'react';
import { useStore } from '@nanostores/react';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Settings,
  Bell,
  Palette,
  Plug,
  Database,
  Shield,
  User,
  X,
  Play,
  CreditCard
} from "lucide-react";
import {
  $settingsDialogState,
  $settingsState,
  closeSettingsDialog,
  setActiveSection,
  updateSettings,
  type SettingsSection
} from "@/state/settings-dialog";
import { authActions } from "@/state/auth";

const settingsSections = [
  { id: 'general' as SettingsSection, label: 'General', icon: Settings },
  { id: 'security' as SettingsSection, label: 'Security', icon: Shield },
  { id: 'account' as SettingsSection, label: 'Subscription & Billing', icon: CreditCard },
];

function GeneralSettings() {
  const settings = useStore($settingsState);
  const [editingField, setEditingField] = React.useState<string | null>(null);
  const [editValue, setEditValue] = React.useState('');

  return (
    <div className="space-y-4 md:space-y-6 p-3 md:p-6">
      <div className="space-y-6">
        {/* Profile Picture */}
        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-neutral-200 flex items-center justify-center overflow-hidden">
                {settings.profilePicture ? (
                  <img src={settings.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <img src="/avatars/avatar-3.png" alt="Profile" className="w-full h-full object-cover" />
                )}
              </div>
              <div>
                <Label className="text-sm font-medium text-foreground">Profile picture</Label>
                <p className="text-xs text-foreground/60 mt-1">JPG, GIF or PNG. 1MB max.</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="text-foreground border-border hover:bg-accent hover:text-accent-foreground"
              onClick={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = 'image/*';
                input.onchange = (e) => {
                  const file = (e.target as HTMLInputElement).files?.[0];
                  if (file) {
                    // In a real app, you'd upload to a server and get back a URL
                    const imageUrl = URL.createObjectURL(file);
                    updateSettings({ profilePicture: imageUrl });
                  }
                };
                input.click();
              }}
            >
              Upload
            </Button>
          </div>
        </div>

        {/* Name */}
        <div className="space-y-2 py-3 border-b border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-foreground">Name</Label>
              {editingField === 'name' ? (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-1">
                  <Input 
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="text-sm"
                    autoFocus
                  />
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      updateSettings({ name: editValue });
                      setEditingField(null);
                    }}
                  >
                    Save
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setEditingField(null)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-foreground/80 mt-1">{settings.name}</p>
              )}
            </div>
            {editingField !== 'name' && (
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-accent hover:text-accent-foreground"
                onClick={() => {
                  setEditingField('name');
                  setEditValue(settings.name);
                }}
              >
                Edit
              </Button>
            )}
          </div>
        </div>

        {/* Email */}
        <div className="space-y-2 py-3 border-b border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-foreground">Email</Label>
              {editingField === 'email' ? (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-1">
                  <Input 
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="text-sm"
                    type="email"
                    autoFocus
                  />
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      updateSettings({ email: editValue });
                      setEditingField(null);
                    }}
                  >
                    Save
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setEditingField(null)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-foreground/80 mt-1">{settings.email}</p>
              )}
            </div>
            {editingField !== 'email' && (
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-accent hover:text-accent-foreground"
                onClick={() => {
                  setEditingField('email');
                  setEditValue(settings.email);
                }}
              >
                Edit
              </Button>
            )}
          </div>
        </div>

        {/* Phone */}
        <div className="space-y-2 py-3 border-b border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-foreground">Phone number</Label>
              {editingField === 'phone' ? (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-1">
                  <Input 
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="text-sm"
                    type="tel"
                    placeholder="Enter phone number"
                    autoFocus
                  />
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      updateSettings({ phoneNumber: editValue });
                      setEditingField(null);
                    }}
                  >
                    Save
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setEditingField(null)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-foreground/60 mt-1">{settings.phoneNumber || 'Not added'}</p>
              )}
            </div>
            {editingField !== 'phone' && (
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-accent hover:text-accent-foreground"
                onClick={() => {
                  setEditingField('phone');
                  setEditValue(settings.phoneNumber);
                }}
              >
                {settings.phoneNumber ? 'Edit' : 'Add'}
              </Button>
            )}
          </div>
        </div>

        {/* Bio */}
        <div className="space-y-2 py-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-foreground">Bio</Label>
              {editingField === 'bio' ? (
                <div className="space-y-2 mt-1">
                  <Textarea 
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="text-sm resize-none"
                    placeholder="Tell others about yourself"
                    rows={3}
                    autoFocus
                  />
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        updateSettings({ bio: editValue });
                        setEditingField(null);
                      }}
                    >
                      Save
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setEditingField(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-foreground/60 mt-1">{settings.bio || 'Tell others about yourself'}</p>
              )}
            </div>
            {editingField !== 'bio' && (
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-accent hover:text-accent-foreground ml-4"
                onClick={() => {
                  setEditingField('bio');
                  setEditValue(settings.bio);
                }}
              >
                Edit
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


function AccountSettings() {
  const settings = useStore($settingsState);
  const [editingField, setEditingField] = React.useState<string | null>(null);
  const [confirmAction, setConfirmAction] = React.useState<string | null>(null);

  return (
    <div className="space-y-4 md:space-y-6 p-3 md:p-6">
        <div className="space-y-6">
        {/* Get Lexa Plus */}
        <div className="space-y-2 py-3 border-b border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-foreground">Get Lexa Plus</Label>
              <p className="text-xs text-foreground/60 mt-1">Upgrade to access premium features</p>
              {confirmAction === 'upgrade' && (
                <div className="mt-3 p-3 bg-primary/10 rounded-lg border border-primary/20">
                  <p className="text-sm text-foreground/80 mb-3">Ready to upgrade to Lexa Plus?</p>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <Button 
                      variant="default" 
                      size="sm"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={() => {
                        alert('Redirecting to upgrade page...');
                        setConfirmAction(null);
                      }}
                    >
                      Continue to upgrade
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setConfirmAction(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
            {confirmAction !== 'upgrade' && (
              <Button 
                variant="default" 
                size="sm" 
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => {
                  setEditingField(null);
                  setConfirmAction('upgrade');
                }}
              >
                Upgrade
              </Button>
            )}
          </div>
        </div>


        {/* Current Plan */}
        <div className="space-y-2 py-3 border-b border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-foreground">Current Plan</Label>
              <p className="text-sm text-foreground/80 mt-1">Starter Individual Plan</p>
              {confirmAction === 'change-plan' && (
                <div className="mt-3 p-3 bg-muted/50 rounded-lg border">
                  <p className="text-sm text-foreground/80 mb-3">Choose a different plan for your needs</p>
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm">Free Plan</span>
                      <Button variant="ghost" size="sm" onClick={() => {
                        alert('Switched to Free Plan');
                        setConfirmAction(null);
                      }}>Select</Button>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded bg-primary/5">
                      <span className="text-sm">Starter Plan (Current)</span>
                      <span className="text-xs text-muted-foreground">Active</span>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm">Pro Plan</span>
                      <Button variant="ghost" size="sm" onClick={() => {
                        alert('Upgrading to Pro Plan...');
                        setConfirmAction(null);
                      }}>Select</Button>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setConfirmAction(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
            {confirmAction !== 'change-plan' && (
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-accent hover:text-accent-foreground"
                onClick={() => {
                  setEditingField(null);
                  setConfirmAction('change-plan');
                }}
              >
                Change Plan
              </Button>
            )}
          </div>
        </div>

        {/* Billing Cycle */}
        <div className="space-y-2 py-3 border-b border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-foreground">Billing Cycle</Label>
              <p className="text-sm text-foreground/80 mt-1">Monthly with automatic renewal</p>
              {confirmAction === 'manage-billing' && (
                <div className="mt-3 p-3 bg-muted/50 rounded-lg border">
                  <p className="text-sm text-foreground/80 mb-3">Choose your billing frequency</p>
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center justify-between p-2 border rounded bg-primary/5">
                      <div>
                        <span className="text-sm">Monthly</span>
                        <p className="text-xs text-muted-foreground">$20/month</p>
                      </div>
                      <span className="text-xs text-muted-foreground">Current</span>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <span className="text-sm">Annual</span>
                        <p className="text-xs text-green-600">$200/year (Save $40)</p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => {
                        alert('Switched to Annual billing');
                        setConfirmAction(null);
                      }}>Select</Button>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setConfirmAction(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
            {confirmAction !== 'manage-billing' && (
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-accent hover:text-accent-foreground"
                onClick={() => {
                  setEditingField(null);
                  setConfirmAction('manage-billing');
                }}
              >
                Manage Billing
              </Button>
            )}
          </div>
        </div>

        {/* Payment Method */}
        <div className="space-y-2 py-3">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-foreground">Payment Method</Label>
              <p className="text-sm text-foreground/80 mt-1">Visa ending in 7382, expires 11/26</p>
              {editingField === 'payment' && (
                <div className="mt-2 p-2 bg-muted/50 rounded-lg border" data-payment-form>
                  <p className="text-sm text-foreground/80 mb-2">Update payment method</p>
                  <div className="space-y-2">
                    <div>
                      <Label className="text-xs text-foreground/60">Card Number</Label>
                      <Input 
                        placeholder="1234 5678 9012 3456"
                        className="text-sm mt-1 h-8"
                        type="text"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs text-foreground/60">Expiry</Label>
                        <Input 
                          placeholder="MM/YY"
                          className="text-sm mt-1 h-8"
                          type="text"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-foreground/60">CVV</Label>
                        <Input 
                          placeholder="123"
                          className="text-sm mt-1 h-8"
                          type="text"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-foreground/60">Name</Label>
                      <Input 
                        placeholder="John Doe"
                        className="text-sm mt-1 h-8"
                        type="text"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        alert('Payment method updated successfully!');
                        setEditingField(null);
                      }}
                    >
                      Save
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setEditingField(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
            {editingField !== 'payment' && (
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-accent hover:text-accent-foreground"
                onClick={() => {
                  setConfirmAction(null);
                  setEditingField('payment');
                  // Scroll to payment form after it renders
                  setTimeout(() => {
                    const paymentForm = document.querySelector('[data-payment-form]');
                    if (paymentForm) {
                      paymentForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                  }, 100);
                }}
              >
                Update Method
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SecuritySettings() {
  const settings = useStore($settingsState);
  const [editingField, setEditingField] = React.useState<string | null>(null);
  const [passwords, setPasswords] = React.useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [confirmAction, setConfirmAction] = React.useState<string | null>(null);

  return (
    <div className="space-y-4 md:space-y-6 p-3 md:p-6">
      <div className="space-y-6">
        {/* Change password */}
        <div className="space-y-2 py-3 border-b border-border/50">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-foreground">Change password</Label>
              {editingField === 'password' ? (
                <div className="space-y-3 mt-3">
                  <div>
                    <Label className="text-xs text-foreground/60">Current password</Label>
                    <Input 
                      type="password"
                      value={passwords.current}
                      onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                      className="text-sm mt-1"
                      placeholder="Enter current password"
                      autoFocus
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-foreground/60">New password</Label>
                    <Input 
                      type="password"
                      value={passwords.new}
                      onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                      className="text-sm mt-1"
                      placeholder="Enter new password"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-foreground/60">Confirm new password</Label>
                    <Input 
                      type="password"
                      value={passwords.confirm}
                      onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                      className="text-sm mt-1"
                      placeholder="Confirm new password"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        if (passwords.new === passwords.confirm && passwords.new.length > 0) {
                          alert('Password changed successfully!');
                          setPasswords({current: '', new: '', confirm: ''});
                          setEditingField(null);
                        } else {
                          alert('Passwords do not match or are empty!');
                        }
                      }}
                    >
                      Save
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setPasswords({current: '', new: '', confirm: ''});
                        setEditingField(null);
                        setConfirmAction(null); // Also close any confirmations
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-foreground/60 mt-1">Update your account password</p>
              )}
            </div>
            {editingField !== 'password' && (
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-accent hover:text-accent-foreground ml-4"
                onClick={() => {
                  setConfirmAction(null); // Close any other open confirmations
                  setEditingField('password');
                  setPasswords({current: '', new: '', confirm: ''});
                }}
              >
                Change
              </Button>
            )}
          </div>
        </div>

        {/* Log out of this device */}
        <div className="space-y-2 py-3 border-b border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-foreground">Log out of this device</Label>
              {confirmAction === 'logout-device' && (
                <div className="mt-3 p-3 bg-muted/50 rounded-lg border">
                  <p className="text-sm text-foreground/80 mb-3">Are you sure you want to log out of this device?</p>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={async () => {
                        await authActions.logout();
                        closeSettingsDialog();
                      }}
                    >
                      Yes, log out
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setConfirmAction(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
            {confirmAction !== 'logout-device' && (
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-accent hover:text-accent-foreground"
                onClick={() => {
                  setEditingField(null); // Close any edit forms
                  setConfirmAction('logout-device');
                }}
              >
                Log out
              </Button>
            )}
          </div>
        </div>

        {/* Log out of all devices */}
        <div className="space-y-2 py-3 border-b border-border/50">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-foreground">Log out of all devices</Label>
              <p className="text-xs text-foreground/60 mt-1">
                Log out of all active sessions across all devices, including your current session. It may take up to 30 minutes for other devices to be logged out.
              </p>
              {confirmAction === 'logout-all' && (
                <div className="mt-3 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                  <p className="text-sm text-foreground/80 mb-3">Are you sure you want to log out of all devices? This action cannot be undone and will log you out of your current session as well.</p>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                      onClick={async () => {
                        await authActions.logout();
                        closeSettingsDialog();
                      }}
                    >
                      Yes, log out all
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setConfirmAction(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
            {confirmAction !== 'logout-all' && (
              <Button 
                variant="outline" 
                size="sm" 
                className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                onClick={() => {
                  setEditingField(null); // Close any edit forms  
                  setConfirmAction('logout-all');
                }}
              >
                Log out all
              </Button>
            )}
          </div>
        </div>

        {/* Delete Account */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <Label className="text-sm font-medium text-foreground">Delete account</Label>
              <p className="text-xs text-foreground/60 mt-1">Permanently delete your account and all associated data</p>
              {confirmAction === 'delete-account' && (
                <div className="mt-3 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                  <div className="space-y-2">
                    <p className="text-sm text-foreground/80 font-medium"> This action cannot be undone</p>
                    <p className="text-xs text-foreground/70">This will permanently delete your account and all data.</p>
                    <div className="pt-1">
                      <Label className="text-xs text-foreground/60">Type "DELETE" to confirm:</Label>
                      <Input 
                        placeholder="Type DELETE to confirm"
                        className="text-sm mt-1 h-8"
                        onChange={(e) => {
                          const deleteBtn = document.getElementById('delete-confirm-btn') as HTMLButtonElement;
                          if (deleteBtn) {
                            deleteBtn.disabled = e.target.value !== 'DELETE';
                          }
                        }}
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <Button 
                        id="delete-confirm-btn"
                        variant="destructive" 
                        size="sm"
                        disabled
                        onClick={() => {
                          alert('Account deletion initiated. You will receive an email confirmation.');
                          closeSettingsDialog();
                        }}
                      >
                        Delete account
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setConfirmAction(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            {confirmAction !== 'delete-account' && (
              <Button 
                variant="destructive" 
                size="sm"
                onClick={() => {
                  setEditingField(null); // Close any edit forms
                  setConfirmAction('delete-account');
                }}
              >
                Delete
              </Button>
            )}
          </div>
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
      case 'security':
        return <SecuritySettings />;
      case 'account':
        return <AccountSettings />;
      default:
        return <GeneralSettings />;
    }
  };

  return (
    <Dialog open={dialogState.isOpen} onOpenChange={closeSettingsDialog}>
      <DialogContent className="w-full max-w-[95vw] max-h-[70vh] h-[70vh] md:max-w-[1200px] md:w-auto md:min-w-[900px] md:h-[600px] md:max-h-[80vh] p-0 bg-background border border-border shadow-2xl">
        <div className="flex flex-col md:flex-row h-full overflow-hidden">
          {/* Sidebar */}
          <div className="w-full md:w-80 bg-muted/30 border-r md:border-r border-b md:border-b-0 flex flex-col">
            {/* <DialogHeader className="p-4 pb-2">
              <div className="flex items-center justify-between">
                <DialogTitle className="text-lg font-semibold">Settings</DialogTitle>
                <DialogClose asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <X className="h-4 w-4" />
                  </Button>
                </DialogClose>
              </div>
            </DialogHeader> */}
            <nav className="p-2 flex-1 flex flex-col md:flex-col items-center justify-start pt-4">
              <div className="flex flex-row md:flex-col w-full justify-center gap-1 md:gap-0 overflow-x-auto md:overflow-x-visible">
                {settingsSections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <Button
                      key={section.id}
                      variant={dialogState.activeSection === section.id ? "secondary" : "ghost"}
                      className="flex-shrink-0 justify-center md:justify-start mb-1 md:mb-1 h-10 w-12 md:w-full px-2 md:px-4"
                      onClick={() => setActiveSection(section.id)}
                    >
                      <Icon className="h-4 w-4 md:mr-3 flex-shrink-0" />
                      <span className="hidden md:inline ml-0 md:ml-0">{section.label}</span>
                    </Button>
                  );
                })}
              </div>
            </nav>
          </div>

          {/* Main content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 md:p-6 pb-2 border-b flex-shrink-0">
              <h2 className="text-lg md:text-xl font-semibold">{activeSection?.label}</h2>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-300 hover:scrollbar-thumb-neutral-400 scrollbar-track-transparent px-2 md:px-0">
              <div className="min-h-full">
                {renderContent()}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
