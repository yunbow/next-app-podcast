"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { BrandLogo } from "@/components/common/BrandLogo";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SearchIcon, RssIcon, LibraryIcon, UserIcon, SettingsIcon } from "./icons";
import { useTranslations } from "@/lib/i18n";

type NavItem = {
  labelKey:
    | "dashboard"
    | "search"
    | "subscriptions"
    | "library"
    | "profile"
    | "settings";
  href: string;
  icon: React.ReactNode;
  authRequired?: boolean;
};

type PlanId = "free" | "basic" | "premium";

const PLAN_BADGE_LABEL: Record<PlanId, string> = {
  free: "Free",
  basic: "Basic",
  premium: "Premium",
};

const PLAN_BADGE_STYLE: Record<PlanId, string> = {
  free: "bg-muted text-muted-foreground",
  basic: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  premium: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
};

function PlanBadge({ plan }: { plan: PlanId }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none",
        PLAN_BADGE_STYLE[plan]
      )}
      aria-label={`Plan: ${PLAN_BADGE_LABEL[plan]}`}
    >
      {PLAN_BADGE_LABEL[plan]}
    </span>
  );
}

const getNavItems = (userId?: string): NavItem[] => [
  {
    labelKey: "dashboard",
    href: "/dashboard",
    icon: <LayoutDashboard className="h-5 w-5" />,
  },
  {
    labelKey: "search",
    href: "/search",
    icon: <SearchIcon />,
    authRequired: true,
  },
  {
    labelKey: "subscriptions",
    href: "/subscriptions",
    icon: <RssIcon />,
    authRequired: true,
  },
  {
    labelKey: "library",
    href: "/library",
    icon: <LibraryIcon />,
    authRequired: true,
  },
  {
    labelKey: "profile",
    href: userId ? `/users/${userId}` : "/dashboard",
    icon: <UserIcon />,
    authRequired: true,
  },
  {
    labelKey: "settings",
    href: "/settings",
    icon: <SettingsIcon />,
    authRequired: true,
  },
];

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();
  const t = useTranslations();

  const filteredNavItems = getNavItems(session?.user?.id).filter((item) => {
    if (item.authRequired && !session) {
      return false;
    }
    return true;
  });

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
    setShowLogoutDialog(false);
  };

  const getUserInitial = () => {
    if (session?.user?.name) {
      return session.user.name.charAt(0).toUpperCase();
    }
    if (session?.user?.email) {
      return session.user.email.charAt(0).toUpperCase();
    }
    return "U";
  };

  return (
    <>
      <aside
        className={cn(
          "bg-background hidden flex-col border-r transition-all duration-300 md:flex",
          isCollapsed ? "w-16" : "w-64"
        )}
        aria-label="Sidebar navigation"
      >
        {/* Header */}
        <div
          className={cn(
            "border-b p-2",
            isCollapsed
              ? "flex flex-col items-center gap-2"
              : "flex items-center justify-between gap-1"
          )}
        >
          <Link
            href="/dashboard"
            className={cn(
              "flex min-w-0 items-center gap-2 text-lg font-bold",
              isCollapsed && "justify-center"
            )}
            aria-label={t.common.appName}
          >
            <BrandLogo size={34} priority />
            {!isCollapsed && (
              <span className="truncate">{t.common.appName}</span>
            )}
          </Link>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-label={isCollapsed ? t.sidebar.expand : t.sidebar.collapse}
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-2" aria-label="Main navigation">
          {filteredNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 transition-colors",
                pathname === item.href
                  ? "bg-accent text-accent-foreground"
                  : "hover:bg-accent hover:text-accent-foreground",
                isCollapsed && "justify-center"
              )}
              aria-label={t.nav[item.labelKey]}
              aria-current={pathname === item.href ? "page" : undefined}
            >
              <span aria-hidden="true">{item.icon}</span>
              {!isCollapsed && <span>{t.nav[item.labelKey]}</span>}
            </Link>
          ))}
        </nav>

        {/* User Info */}
        {session && (
          <div className="border-t p-4">
            <button
              onClick={() => setShowLogoutDialog(true)}
              className={cn(
                "hover:bg-accent flex w-full items-center gap-3 rounded-md p-2 transition-colors",
                isCollapsed && "justify-center"
              )}
              aria-label={t.accessibility.userMenu}
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback>{getUserInitial()}</AvatarFallback>
              </Avatar>
              {!isCollapsed && (
                <div className="flex-1 overflow-hidden text-left">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-medium">
                      {session.user?.name || t.common.nameNotSet}
                    </p>
                    <PlanBadge plan={session.user?.plan ?? "free"} />
                  </div>
                  <p className="text-muted-foreground truncate text-xs">
                    {session.user?.email}
                  </p>
                </div>
              )}
            </button>
          </div>
        )}
      </aside>

      {/* Logout Dialog */}
      <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.sidebar.logoutConfirm}</DialogTitle>
            <DialogDescription>{t.sidebar.logoutDescription}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowLogoutDialog(false)}
            >
              {t.common.cancel}
            </Button>
            <Button onClick={handleLogout} className="gap-2">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {t.sidebar.logout}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
