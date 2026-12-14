"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Bell, Boxes, ChevronRight, Handshake, History, LayoutDashboard, LineChart, MapPin, Users, type LucideIcon } from "lucide-react";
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

// shadcn sidebar-07; `requires` only hides links, the server checks every action.
type Need = "notifications" | "users" | "finance" | "crm" | "activity";
// `under`: reached from that screen, not listed; it marks that link while open. `sub`: a small heading inside the section.
type Screen = { group: string; label: string; href: string; requires?: Need; under?: string; sub?: string };
const screens: Screen[] = [
  { group: "Ana sayfa", label: "Ana sayfa", href: "/" },
  { group: "Stok", label: "Genel bakış", href: "/stok" },
  { group: "Stok", label: "Ürünler", href: "/urunler" },
  { group: "Stok", label: "Lokasyonlar", href: "/lokasyonlar", requires: "users" },
  { group: "Stok", label: "Stok durumu", href: "/stok-durumu", under: "/stok" },
  { group: "Stok", label: "Stok hareketleri", href: "/hareketler", under: "/stok" },
  { group: "Stok", label: "Mal kabul", href: "/mal-kabul", under: "/stok" },
  { group: "Stok", label: "Stok çıkışı", href: "/stok-cikisi", under: "/stok" },
  { group: "Stok", label: "Transfer", href: "/transfer", under: "/stok" },
  { group: "Stok", label: "Stok girişi", href: "/stok-girisi", under: "/stok" },
  { group: "Stok", label: "Sayım", href: "/sayim", under: "/stok" },
  { group: "Satış", label: "Genel bakış", href: "/satis", requires: "crm" },
  { group: "Satış", label: "Bugün", href: "/bugun", requires: "crm" },
  { group: "Satış", label: "Müşteriler", href: "/musteriler", requires: "crm" },
  { group: "Satış", label: "Takipler", href: "/musteriler/bugun", requires: "crm", under: "/satis" },
  { group: "Satış", label: "Adaylar", href: "/musteriler/adaylar", requires: "crm", under: "/satis" },
  { group: "Satış", label: "Talepler", href: "/musteriler/talepler", requires: "crm", under: "/satis" },
  { group: "Finans", label: "Genel bakış", href: "/finans", requires: "finance" },
  { group: "Finans", label: "Faturalar", href: "/faturalar", requires: "finance" },
  { group: "Finans", label: "Fiyatlar", href: "/finans/fiyatlar", requires: "finance" },
  { group: "Finans", label: "Fiyat hesapla", href: "/finans/fiyat-hesapla", requires: "finance", sub: "Hesaplama" },
  { group: "Finans", label: "KDV", href: "/finans/kdv", requires: "finance", sub: "Hesaplama" },
  { group: "Finans", label: "Tahsilat", href: "/finans/tahsilat", requires: "finance", under: "/finans" },
  { group: "Finans", label: "Giderler", href: "/finans/giderler", requires: "finance", under: "/finans" },
  { group: "Finans", label: "Ürün satışları", href: "/finans/urunler", requires: "finance", under: "/finans" },
  { group: "Finans", label: "Trafo kârlılığı", href: "/finans/trafo", requires: "finance", under: "/finans" },
  { group: "Finans", label: "Stok değeri", href: "/finans/stok-degeri", requires: "finance", under: "/finans" },
  { group: "Yönetim", label: "İşlem geçmişi", href: "/islem-gecmisi", requires: "activity" },
  { group: "Yönetim", label: "Bildirimler", href: "/bildirimler", requires: "notifications" },
  { group: "Yönetim", label: "Kullanıcılar", href: "/kullanicilar", requires: "users" },
];

// Each section's icon in its own colour, so a section is found by colour before it is read; Yönetim lives in the user menu.
const icons: Record<string, LucideIcon> = { "Ana sayfa": LayoutDashboard, Stok: Boxes, Satış: Handshake, Finans: LineChart, "İşlem geçmişi": History, Bildirimler: Bell, Kullanıcılar: Users, Lokasyonlar: MapPin };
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
  const [open, setOpen] = useState(here);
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
  // Each section has a Genel bakış; the header names whose.
  return screen?.label === "Genel bakış" ? `${screen.group} · Genel bakış` : (screen?.label ?? "Artek");
}

// The longest matching link wins, so /musteriler/bugun marks Takipler and not Müşteriler.
function current(pathname: string) {
  // Yapılamadı sebepleri is opened from Takipler and belongs to it.
  if (pathname.startsWith("/musteriler/sebepler")) return screens.find((s) => s.href === "/musteriler/bugun");
  return screens
    .filter((s) => (s.href === "/" ? pathname === "/" : pathname === s.href || pathname.startsWith(`${s.href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
