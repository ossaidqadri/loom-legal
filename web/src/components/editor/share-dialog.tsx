import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link, Users, Mail, Copy, Check } from "lucide-react";

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: any;
}

export function ShareDialog({ open, onOpenChange, document }: ShareDialogProps) {
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState('view');
  const [linkCopied, setLinkCopied] = useState(false);

  const shareableLink = `${window.location.origin}/document/${document._id}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareableLink);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy link:', error);
    }
  };

  const addPerson = () => {
    if (email.trim()) {
      // Add person logic here
      console.log('Adding person:', email, 'with permission:', permission);
      setEmail('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-background">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Share "{document.title}"
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Add people */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                placeholder="Add people by email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addPerson()}
                className="flex-1"
              />
              <Select value={permission} onValueChange={setPermission}>
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="view">View</SelectItem>
                  <SelectItem value="edit">Edit</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={addPerson} disabled={!email.trim()}>
                <Mail className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Current collaborators */}
          <div className="space-y-2">
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  You
                </div>
                <div>
                  <div className="text-sm font-medium">You</div>
                  <div className="text-xs text-muted-foreground">Owner</div>
                </div>
              </div>
              <Badge variant="secondary">Owner</Badge>
            </div>
          </div>

          {/* Share link */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Link className="h-4 w-4" />
              Get link
            </div>
            <div className="flex gap-2">
              <Input
                value={shareableLink}
                readOnly
                className="flex-1 text-xs"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={copyLink}
                className="shrink-0"
              >
                {linkCopied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Anyone with the link can view this document
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}