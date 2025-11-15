"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { signUpWithPassword, signInWithOAuth } from "@/lib/supabase/auth";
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
import Link from "next/link";
import GoogleIcon from "@/assets/icons/google";
import FacebookIcon from "@/assets/icons/facebook";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function RegistrationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const callbackUrl = searchParams.get("from") ?? "/dashboard";

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      setIsLoading(true);
      setError(null);

      await signUpWithPassword(values.email, values.password, values.name);

      // Registration successful - redirect to login
      router.push("/login?registered=true");
    } catch (error: any) {
      setError(error.message || "Registration failed. Please try again.");
      console.error("Registration error:", error);
    } finally {
      setIsLoading(false);
    }
  }

  const handleSocialSignUp = async (provider: "google" | "facebook") => {
    try {
      await signInWithOAuth(provider, callbackUrl);
      // OAuth redirects automatically, so we don't need to handle the response
    } catch (error: any) {
      setError(error.message || `Error signing up with ${provider}`);
    }
  };
  return (
    <>
      <Card className="w-[400px] border-none shadow-lg">
        <CardHeader>
          <CardTitle>Create an Account</CardTitle>
          <CardDescription>Join our alumni community today.</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded">
              {error}
            </div>
          )}
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 mb-4"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormControl>
                      <AnimatedInput
                        label="Full Name"
                        placeholder="John Doe"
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
                        helperText="Must be at least 6 characters"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full cursor-pointer"
                disabled={isLoading}
              >
                {isLoading ? "Creating account..." : "Register"}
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
              onClick={() => handleSocialSignUp("google")}
            >
              Continue with Google <GoogleIcon className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full cursor-pointer"
              onClick={() => handleSocialSignUp("facebook")}
            >
              Continue with Facebook <FacebookIcon className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
      <Card className="w-[400px] mt-4">
        <CardContent className="p-2">
          <div className="flex items-center justify-center gap-2">
            <CardDescription>Already have an account?</CardDescription>
            <Link type="button" className="text-sm" href="/login">
              Sign In →
            </Link>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
