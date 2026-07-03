"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { subscriptionApi } from "@/services/subscription-api";
import { useStore } from "@nanostores/react";
import { $auth, getAuthHeader, auth } from "@/state/auth";
import { BASE_URLS } from "@/lib/endpoints";

export const dynamic = "force-dynamic";

interface User {
  id: string;
  email: string;
  name: string;
}

const updateSubscriptionSchema = z.object({
  userId: z.string().min(1, "User is required"),
  plan: z.enum(["free", "pro", "enterprise"], {
    message: "Please select a valid plan",
  }),
  status: z.string().optional().default("active"),
});

type UpdateSubscriptionForm = z.infer<typeof updateSubscriptionSchema>;

export default function AdminUsersPage() {
  const authState = useStore($auth);
  const [isLoading, setIsLoading] = useState(false);
  const [isDevelopment, setIsDevelopment] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openUserSelect, setOpenUserSelect] = useState(false);

  const form = useForm<UpdateSubscriptionForm>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(updateSubscriptionSchema) as any,
    defaultValues: {
      userId: "",
      plan: "free",
      status: "active",
    },
  });

  useEffect(() => {
    // Check if running in development
    const isDev = process.env.NODE_ENV === "development";
    setIsDevelopment(isDev);

    if (!isDev) {
      toast.error("This page is only available in development mode");
    }
  }, []);

  // Search users via API (memoized to avoid re-creating on every render)
  const searchUsers = useCallback(async (query: string) => {
    if (!query.trim() || query.length < 2) {
      setUsers([]);
      return;
    }

    setIsLoadingUsers(true);
    try {
      const authHeader = getAuthHeader();
      if (!authHeader) {
        console.error("No auth token available");
        setUsers([]);
        setIsLoadingUsers(false);
        return;
      }

      const response = await fetch(
        `${BASE_URLS.AUTH}/api/v1/users/search?q=${encodeURIComponent(query)}&limit=50`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: authHeader,
          },
        },
      );

      if (!response.ok) {
        console.error("User search failed:", response.status);
        setUsers([]);
        return;
      }

      const data = await response.json();
      if (data.users && Array.isArray(data.users)) {
        setUsers(data.users.slice(0, 50)); // Limit to 50 results
      } else {
        setUsers([]);
      }
    } catch (error) {
      console.error("Failed to search users:", error);
      setUsers([]);
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  // Debounced user search with proper validation
  useEffect(() => {
    // Minimum query length check
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setUsers([]);
      return;
    }

    // 300ms debounce
    const timer = setTimeout(() => {
      searchUsers(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Show loading while auth is initializing
  if (!authState.isInitialized || !authState.user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  if (!isDevelopment) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="p-6 max-w-md">
          <h1 className="text-xl font-semibold mb-2">Not Available</h1>
          <p className="text-muted-foreground">
            This admin panel is only available in development environments.
          </p>
        </Card>
      </div>
    );
  }

  async function onSubmit(data: UpdateSubscriptionForm) {
    setIsLoading(true);
    try {
      const response = await subscriptionApi.updateUserSubscription(
        data.userId,
        {
          plan: data.plan,
          status: data.status || "active",
        },
      );

      if (response.success && response.user) {
        toast.success(
          `Subscription updated to ${data.plan}`,
        );

        // If we updated the current user, refresh their profile
        if (authState.user?.id === data.userId) {
          await auth.refreshProfile();
          toast.success("Your plan has been updated. Refresh to see new templates!");
        }

        form.reset();
        setUsers([]);
        setSearchQuery("");
      } else {
        toast.error(response.error || "Failed to update subscription");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "An unexpected error occurred";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto">
        <Card className="p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold mb-2">Admin Panel</h1>
            <p className="text-muted-foreground text-sm">
              Development only - Update user subscription plans
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* User Selection Field */}
              <FormField
                control={form.control}
                name="userId"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Select User</FormLabel>
                    <Popover open={openUserSelect} onOpenChange={setOpenUserSelect}>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              "justify-between",
                              !field.value && "text-muted-foreground",
                            )}
                            disabled={isLoading || isLoadingUsers}
                          >
                            {field.value
                              ? users.find((user) => user.id === field.value)
                                  ?.email ||
                                users.find((user) => user.id === field.value)
                                  ?.name ||
                                "Select user..."
                              : "Select user..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="p-0 w-full">
                        <Command shouldFilter={false}>
                          <CommandInput
                            placeholder="Search by name or email..."
                            value={searchQuery}
                            onValueChange={setSearchQuery}
                          />
                          <CommandList>
                            {isLoadingUsers ? (
                              <CommandEmpty>Loading users...</CommandEmpty>
                            ) : users.length === 0 ? (
                              <CommandEmpty>No users found</CommandEmpty>
                            ) : (
                              <CommandGroup>
                                {users.map((user) => (
                                  <CommandItem
                                    key={user.id}
                                    value={user.id}
                                    onSelect={(currentValue) => {
                                      form.setValue(
                                        "userId",
                                        currentValue === field.value
                                          ? ""
                                          : currentValue,
                                      );
                                      setOpenUserSelect(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        field.value === user.id
                                          ? "opacity-100"
                                          : "opacity-0",
                                      )}
                                    />
                                    <div className="flex flex-col">
                                      <span className="font-medium">
                                        {user.name}
                                      </span>
                                      <span className="text-xs text-muted-foreground">
                                        {user.email}
                                      </span>
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            )}
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Plan Selection */}
              <FormField
                control={form.control}
                name="plan"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subscription Plan</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={isLoading}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a plan" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="free">Free</SelectItem>
                        <SelectItem value="pro">Pro</SelectItem>
                        <SelectItem value="enterprise">Enterprise</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Status Field */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={isLoading}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="expired">Expired</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Submit Button */}
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? "Updating..." : "Update Subscription"}
              </Button>
            </form>
          </Form>

          {/* Dev Info */}
          <div className="mt-6 p-4 bg-muted rounded-lg text-sm">
            <p className="font-medium mb-2">Development Only</p>
            <ul className="space-y-1 text-muted-foreground">
              <li>This endpoint is only available in development/staging</li>
              <li>It is blocked in production environments</li>
              <li>Select a user from the dropdown to update their plan</li>
              <li>Search by name or email to find users quickly</li>
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}
