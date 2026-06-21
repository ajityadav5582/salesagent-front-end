'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  LayoutDashboard,
  MessageSquare,
  ShoppingCart,
  Package,
  Settings,
  Users,
  Building2,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface SidebarProps {
  role: 'merchant' | 'admin';
}

const merchantNavItems = [
  { title: 'Dashboard', href: '/merchant/dashboard', icon: LayoutDashboard },
  { title: 'Conversations', href: '/merchant/conversations', icon: MessageSquare },
  { title: 'Orders', href: '/merchant/orders', icon: ShoppingCart },
  { title: 'Products', href: '/merchant/products', icon: Package },
  { title: 'Channels', href: '/merchant/channels', icon: Settings },
];

const adminNavItems = [
  { title: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { title: 'Merchants', href: '/admin/merchants', icon: Users },
  { title: 'Organizations', href: '/admin/organizations', icon: Building2 },
];

export function AppSidebar({ role }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const navItems = role === 'merchant' ? merchantNavItems : adminNavItems;

  return (
    <div
      className={cn(
        'relative flex h-screen flex-col border-r bg-card transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex h-16 items-center justify-between border-b px-4">
        {!collapsed && (
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <span className="text-primary">Sales</span>
            <span>Agent</span>
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className={cn('h-8 w-8', collapsed && 'mx-auto')}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                variant={pathname === item.href ? 'secondary' : 'ghost'}
                className={cn(
                  'w-full justify-start gap-3 font-normal',
                  collapsed && 'justify-center px-2'
                )}
              >
                <item.icon className="h-4 w-4" />
                {!collapsed && <span>{item.title}</span>}
              </Button>
            </Link>
          ))}
        </nav>
      </ScrollArea>

      <Separator />
      <div className="flex items-center gap-3 border-t p-4">
        <Avatar className="h-8 w-8">
          <AvatarFallback>
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
        {!collapsed && (
          <div className="flex flex-1 flex-col overflow-hidden">
            <span className="truncate text-sm font-medium">{user?.name}</span>
            <span className="truncate text-xs text-muted-foreground capitalize">{user?.role}</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={logout}
          className={cn('h-8 w-8', collapsed && 'mx-auto')}
          title="Logout"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
