"use client";

import { useEffect, useState } from "react";
import { signInWithPassword, signInWithOAuth } from "@/lib/supabase/auth";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { AnimatedInput } from "@/components/animations";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Link from "next/link";
import GoogleIcon from "@/assets/icons/google";
import FacebookIcon from "@/assets/icons/facebook";

const formSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showRegistered, setShowRegistered] = useState(false);
  const callbackUrl = searchParams.get("from") ?? "/dashboard";
  const registered = searchParams.get("registered");

  useEffect(() => {
    if (registered) {
      setShowRegistered(true);
      const timer = setTimeout(() => {
        setShowRegistered(false);
      }, 10000); // Hide after 10 seconds

      return () => clearTimeout(timer);
    }
  }, [registered]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setIsLoading(true);
      setError(null);

      await signInWithPassword(values.email, values.password);
      
      // Success - redirect to callback URL
      router.push(callbackUrl);
      router.refresh();
    } catch (error: any) {
      setError(error.message || "Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  }

  const handleSocialLogin = async (provider: "google" | "facebook") => {
    try {
      await signInWithOAuth(provider, callbackUrl);
      // OAuth redirects automatically, so we don't need to handle the response
    } catch (error: any) {
      setError(error.message || `Error signing in with ${provider}`);
    }
  };

  return (
    <>
      <Card className="w-[400px] border-none shadow-lg">
        <CardHeader>
          <CardTitle>Welcome Back</CardTitle>
          <CardDescription>Sign in to your alumni account</CardDescription>
        </CardHeader>
        <CardContent>
          {showRegistered && (
            <Alert className="mb-4 text-green-500">
              <AlertDescription className="border-green-500">
                Registration successful! Please sign in.
              </AlertDescription>
            </Alert>
          )}
          {error && (
            <Alert className="mb-4" variant="destructive">
              <AlertDescription>
                {error}
              </AlertDescription>
            </Alert>
          )}
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 mb-4"
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormControl>
                      <AnimatedInput
                        label="Email"
                        type="email"
                        placeholder="john@example.com"
                        error={fieldState.error?.message}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormControl>
                      <AnimatedInput
                        label="Password"
                        type="password"
                        error={fieldState.error?.message}
                        showPasswordToggle={true}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full cursor-pointer" disabled={isLoading}>
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </Form>
          <div className="space-y-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-full cursor-pointer"
              onClick={() => handleSocialLogin("google")}
            >
              Continue with Google <GoogleIcon className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full cursor-pointer"
              onClick={() => handleSocialLogin("facebook")}
            >
              Continue with Facebook <FacebookIcon className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card className="w-[400px] mt-4">
        <CardContent className="p-2">
          <div className="flex items-center justify-center gap-2">
            <CardDescription>Don&apos;t have an account?</CardDescription>
            <Link type="button" className="text-sm" href="/register">
              Register →
            </Link>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
