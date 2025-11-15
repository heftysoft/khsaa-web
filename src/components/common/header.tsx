"use client";

import { UserNav } from "@/components/nav/user-nav";

import { motion } from "framer-motion";
import { MainNav } from "@/components/nav/main-nav";
import { ModeSwitcher } from "../nav/mode-switcher";
import { Button } from "../ui/button";
import { useState } from "react";
import Link from "next/link";
import { Menu, Home, Info, Calendar, Image, Users, Mail, Settings, LogOut } from "lucide-react";
import { useSession } from "@/hooks/use-session";
import { AnimatedMenu, type MenuItem } from "@/components/animations";
import { usePathname } from "next/navigation";
import { signOut } from "@/lib/supabase/auth";
import { useRouter } from "next/navigation";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { session, loading } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const menuItems: MenuItem[] = [
    { id: 'home', label: 'Home', href: '/', icon: <Home className="w-4 h-4" />, active: pathname === '/' },
    { id: 'about', label: 'About', href: '/about', icon: <Info className="w-4 h-4" />, active: pathname?.startsWith('/about') },
    { id: 'events', label: 'Events', href: '/events', icon: <Calendar className="w-4 h-4" />, active: pathname?.startsWith('/events') },
    { id: 'gallery', label: 'Gallery', href: '/gallery', icon: <Image className="w-4 h-4" />, active: pathname?.startsWith('/gallery') },
    ...(session ? [
      { id: 'directory', label: 'Directory', href: '/directory', icon: <Users className="w-4 h-4" />, active: pathname?.startsWith('/directory') } as MenuItem,
    ] : []),
    { id: 'contact', label: 'Contact', href: '/contact', icon: <Mail className="w-4 h-4" />, active: pathname?.startsWith('/contact') },
    ...(session ? [
      { id: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: <Settings className="w-4 h-4" />, active: pathname?.startsWith('/dashboard') } as MenuItem,
      ...(session.user.role === 'ADMIN' ? [
        { id: 'admin', label: 'Admin', href: '/admin', icon: <Settings className="w-4 h-4" />, active: pathname?.startsWith('/admin') } as MenuItem,
      ] : []),
      { id: 'logout', label: 'Log Out', onClick: async () => { await signOut(); router.push('/'); }, icon: <LogOut className="w-4 h-4" /> } as MenuItem,
    ] : [
      { id: 'login', label: 'Sign In', href: '/login', icon: <Home className="w-4 h-4" /> } as MenuItem,
      { id: 'register', label: 'Join Now', href: '/register', icon: <Users className="w-4 h-4" /> } as MenuItem,
    ]),
  ];
  return (
    <motion.header
      className="border-grid sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/60"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="container-wrapper">
        <div className="container flex h-16 items-center">
          <MainNav />
          <div className="flex flex-1 items-center justify-end space-x-4">
            <UserNav />
            {!loading && !session && (
              <div className="hidden md:flex gap-2">
                <Button variant="outline" asChild>
                  <Link href="/login">Sign In</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Join Now</Link>
                </Button>
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <ModeSwitcher />
          </div>
        </div>
      </div>
      <AnimatedMenu
        items={menuItems}
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />
    </motion.header>
  );
}
