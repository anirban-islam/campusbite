"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Header, Footer, Announcement } from "@/components/layout";
import { Logo, Button, Input, Badge, toast } from "@/components/ui";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  GraduationCap,
  Sparkles,
} from "@/lib/icons";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      newErrors.email = "Please enter your email address";
    } else if (!email.includes("@")) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Please enter your password";
    } else if (password.length < 4) {
      newErrors.password = "Password must be at least 4 characters";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        toast.error(data.error || "Invalid email or password", { rounded: "sm" });
        setIsLoading(false);
        return;
      }

      toast.success("Welcome back!", {
        description: `Signed in as ${data.user.firstName} (${data.user.role}).`,
        rounded: "sm",
      });

      // Calculate redirect destination
      const userRole = (data.user?.role || "customer").toLowerCase();
      let targetDestination = data.redirectTo || "/account";

      if (callbackUrl && callbackUrl.startsWith("/")) {
        // If customer tried to access dashboard, redirect to /account instead
        if (callbackUrl.startsWith("/dashboard") && !["admin", "vendor"].includes(userRole)) {
          targetDestination = "/account";
        } else {
          targetDestination = callbackUrl;
        }
      }

      // Hard redirect with window.location to ensure fresh cookies are sent on initial page load
      window.location.href = targetDestination;
    } catch {
      toast.error("Network error. Please try again.", { rounded: "sm" });
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-6">
      {/* Card Container */}
      <div className="bg-card rounded-sm shadow-sm p-6 sm:p-8 space-y-6">
        {/* Header: Logo, Badge & Heading */}
        <div className="flex flex-col items-center text-center space-y-2">
          <Logo variant="icon" size="lg" asLink={true} className="mb-1" />

          <div className="inline-flex items-center gap-1.5 pt-1">
            <Badge variant="available" size="sm" rounded="sm">
              <GraduationCap className="w-3.5 h-3.5 mr-1" />
              Campus Dining Portal
            </Badge>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground pt-1">
            Welcome to Campus<span className="text-primary">Bite</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Sign in with your campus credentials to order food and access
            dining services.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Input */}
          <div className="space-y-1">
            <Input
              type="email"
              label="Email Address"
              placeholder="name@campus.edu"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              error={errors.email}
              leftIcon={<Mail className="w-4 h-4 text-muted-foreground" />}
              autoComplete="email"
              disabled={isLoading}
              rounded="sm"
            />
          </div>

          {/* Password Input */}
          <div className="space-y-1">
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-foreground">Password</label>
              <Link
                href="/forgot-pass"
                className="text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              error={errors.password}
              leftIcon={<Lock className="w-4 h-4 text-muted-foreground" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-muted-foreground hover:text-foreground transition-colors p-0.5"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
              autoComplete="current-password"
              disabled={isLoading}
              rounded="sm"
            />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            variant="primary"
            size="md"
            rounded="sm"
            fullWidth
            isLoading={isLoading}
            className="mt-2"
          >
            <span>Sign In</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </form>

        {/* Demo Credentials Box */}
        <div className="bg-muted/40 rounded-sm p-3.5 space-y-1.5 border border-border/30">
          <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Campus Demo Accounts:</span>
          </div>
          <div className="text-[11px] text-muted-foreground space-y-0.5 font-mono">
            <div>
              <strong className="text-foreground">Admin:</strong> admin@campusbite.com / admin123
            </div>
            <div>
              <strong className="text-foreground">Student:</strong> student@campusbite.com / student123
            </div>
          </div>
        </div>

        {/* Card Footer: Register Link */}
        <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border/30">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-bold text-primary hover:text-primary-hover underline underline-offset-4 transition-colors"
          >
            Create campus account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Top Announcement Bar */}
      <Announcement variant="subtle" />

      {/* Main Campus Navigation Header */}
      <Header />

      {/* Login Main Content Area */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="py-20 text-center text-sm text-muted-foreground">Loading login...</div>}>
          <LoginForm />
        </Suspense>
      </main>

      {/* Global Campus Footer */}
      <Footer />
    </div>
  );
}
