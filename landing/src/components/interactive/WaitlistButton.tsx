'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

interface Props {
  className?: string;
  buttonText?: string;
  size?: 'default' | 'sm';
  showIcon?: boolean;
}

export default function WaitlistButton({
  className,
  buttonText = 'Join Waitlist',
  size = 'default',
  showIcon = true,
}: Props) {
  const [email, setEmail] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: result.message || 'Successfully joined the waitlist!' });
        setEmail('');
        setTimeout(() => {
          setIsOpen(false);
          setMessage(null);
        }, 2000);
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to join waitlist. Please try again.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const sizeClasses = size === 'sm'
    ? (showIcon 
        ? 'px-[20px] pl-[20px] pr-[8px] py-[10px] gap-[8px] min-h-[40px] min-w-[40px]' 
        : 'px-[20px] py-[10px] min-h-[40px] min-w-[40px]')
    : (showIcon 
        ? 'px-[28px] pl-[28px] pr-[10px] py-[12px] gap-[10px] min-h-[44px] min-w-[44px]'
        : 'px-[28px] py-[12px] min-h-[44px] min-w-[44px]');

  const textClasses = size === 'sm'
    ? 'text-[14px] tracking-[-0.3px] leading-[22px]'
    : 'text-[16.5px] tracking-[-0.36px] leading-[25.2px]';

  const iconSize = size === 'sm' ? 'w-[26px] h-[26px]' : 'w-[30px] h-[30px]';
  const svgSize = size === 'sm' ? 'w-[13px] h-[9px]' : 'w-[15px] h-[10px]';

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          className={`bg-[#1d6360] hover:bg-[#1a5754] rounded-full shadow-[0px_6px_20px_0px_rgba(70,69,71,0.6)] transition-colors border border-[#1d6360] touch-manipulation h-auto ${sizeClasses} ${className || ''}`}
        >
          <span className={`text-white font-medium ${textClasses}`}>
            {buttonText}
          </span>
          {showIcon && (
            <div className={`${iconSize} bg-white rounded-full flex items-center justify-center flex-shrink-0`}>
              <svg className={`${svgSize} text-[#1d6360]`} fill="none" viewBox="0 0 15 10" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 5H14M14 5L10 1M14 5L10 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          )}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Join Our Waitlist</DialogTitle>
          <DialogDescription>
            Be the first to know when we launch. Enter your email below to join our waitlist.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isSubmitting}
              autoFocus
            />
          </div>

          {message && (
            <div className={`text-sm ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
              {message.text}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#1d6360] hover:bg-[#1a5754]"
            >
              {isSubmitting ? 'Submitting...' : 'Join Waitlist'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}