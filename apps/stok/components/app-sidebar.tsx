"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Bell, Boxes, ChevronRight, Handshake, History, LayoutDashboard, LineChart, Users, type LucideIcon } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@artek/ui/components/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@artek/ui/components/sidebar";
import { NavUser } from "./nav-user";
import { screens, type Need, type Screen } from "./screens";

// shadcn sidebar-07.

const icons: Record<string, LucideIcon> = { Stok: Boxes, Satış: Handshake, Finans: LineChart, "İşlem geçmişi": History, Bildirimler: Bell, Kullanıcılar: Users };
// Each section's icon in its own colour, found before it is read; Yönetim lives in the user menu.
const sections = [
  { title: "Stok", color: "text-blue-600 dark:text-blue-400" },
  { title: "Satış", color: "text-green-600 dark:text-green-400" },
  { title: "Finans", color: "text-teal-600 dark:text-teal-400" },
];

export function AppSidebar({
  user,
  allowed,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: { name: string; email: string };
  allowed: Record<Need, boolean>;
}) {
  const pathname = usePathname();
  const here = current(pathname);
  const active = here?.under ? screens.find((s) => s.href === here.under) : here;
  const visible = screens.filter((s) => !s.under && (!s.requires || allowed[s.requires]));
  const admin = visible.filter((s) => s.group === "Yönetim").map((s) => ({ ...s, icon: icons[s.label] }));

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <Boxes className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Artek</span>
                  <span className="truncate text-xs">Stok, satış ve finans</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Ana sayfa" isActive={active?.href === "/"}>
                <Link href="/">
                  <LayoutDashboard className="text-slate-500" />
                  <span>Ana sayfa</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            {sections.map((section) => {
              const items = visible.filter((s) => s.group === section.title);
              return items.length > 0 && <NavSection key={section.title} {...section} items={items} active={active} />;
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} admin={admin} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

// Opens on the page's own section; with the sidebar folded to icons, a click unfolds it there.
function NavSection({ title, color, items, active }: { title: string; color: string; items: Screen[]; active: Screen | undefined }) {
  const { state, setOpen: setSidebarOpen } = useSidebar();
  const here = !!active && items.includes(active);
  // Follows navigation until the user opens or closes it by hand.
  const [toggled, setOpen] = useState<boolean | null>(null);
  const open = toggled ?? here;
  const Icon = icons[title];
  return (
    <Collapsible asChild open={open} onOpenChange={setOpen} className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton
            tooltip={title}
            isActive={here && state === "collapsed"}
            onClick={(event) => {
              if (state !== "collapsed") return;
              event.preventDefault();
              setSidebarOpen(true);
              setOpen(true);
            }}
          >
            <Icon className={color} />
            <span>{title}</span>
            <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {items.map((s, i) => (
              <SidebarMenuSubItem key={s.href}>
                {s.sub && s.sub !== items[i - 1]?.sub && <span className="text-muted-foreground block px-2 pt-2 pb-1 text-xs">{s.sub}</span>}
                <SidebarMenuSubButton asChild isActive={s === active}>
                  <Link href={s.href}>
                    <span>{s.label}</span>
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

export function useScreenTitle() {
  const pathname = usePathname();
  const screen = current(pathname);
  return screen?.title ?? screen?.label ?? "Artek";
}

// The longest matching link wins, so /musteriler/bugun marks Takipler and not Müşteriler.
function current(pathname: string) {
  return screens
    .filter((s) => (s.href === "/" ? pathname === "/" : pathname === s.href || pathname.startsWith(`${s.href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
