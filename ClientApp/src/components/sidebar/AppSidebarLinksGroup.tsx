import {
  Bug,
  ChartBar,
  Clock,
  CookingPot,
  Dumbbell,
  Home,
  Library,
  BookOpen,
  CheckSquare,
  Guitar,
  LucideProps,
  NotebookPen,
  PersonStanding,
  Play,
  Search,
  Settings,
  SquarePlay,
  GalleryVerticalEnd,
  Users,
  Utensils,
  Youtube,
} from "lucide-react";

import { FileRoutesByTo } from "@/routeTree.gen";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
} from "../ui/sidebar";
import AppSidebarGuitarTabsGroup from "./AppSidebarGuitarTabsGroup";
import AppSidebarLinkButton from "./AppSidebarLinkButton";
import AppSidebarLinksSubGroup from "./AppSidebarLinksSubGroup";

type SidebarLink = {
  title: string;
  url: keyof FileRoutesByTo;
  icon: React.ForwardRefExoticComponent<
    Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>
  >;
  links?: never;
  kind?: never;
};

export type SidebarSubMenu = {
  title: string;
  icon: React.ForwardRefExoticComponent<
    Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>
  >;
  links: SidebarLink[];
  kind?: never;
};

type SidebarGuitarTabsMenu = {
  kind: "guitar-tabs";
  title: string;
  icon: React.ForwardRefExoticComponent<
    Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>
  >;
};

type SidebarEntry = SidebarLink | SidebarSubMenu | SidebarGuitarTabsMenu;

const sidebarSchema: SidebarEntry[] = [
  {
    title: "Home",
    url: "/home",
    icon: Home,
  },
  {
    title: "Habits",
    url: "/habits",
    icon: CheckSquare,
  },
  {
    title: "Nutrition",
    icon: Utensils,
    links: [
      {
        title: "Overview",
        url: "/nutrition/overview",
        icon: ChartBar,
      },
      {
        title: "Diary",
        url: "/nutrition/diary",
        icon: NotebookPen,
      },
      {
        title: "Recipes",
        url: "/nutrition/recipes",
        icon: CookingPot,
      },
    ],
  },
  {
    title: "Trainings",
    icon: PersonStanding,
    links: [
      {
        title: "Overview",
        url: "/trainings/overview",
        icon: ChartBar,
      },
      {
        title: "Exercises",
        url: "/trainings/exercises",
        icon: Dumbbell,
      },
      {
        title: "Workouts",
        url: "/trainings/workouts",
        icon: Dumbbell,
      },
      {
        title: "Workout history",
        url: "/trainings/history",
        icon: Clock,
      },
      {
        title: "Ongoing workout",
        url: "/trainings/ongoing-workout",
        icon: SquarePlay,
      },
    ],
  },
  {
    title: "Reading",
    icon: BookOpen,
    links: [
      {
        title: "Dashboard",
        url: "/reading/dashboard",
        icon: ChartBar,
      },
      {
        title: "Books",
        url: "/reading/books",
        icon: BookOpen,
      },
      {
        title: "History",
        url: "/reading/history",
        icon: Clock,
      },
      {
        title: "Shorts",
        url: "/reading/shorts",
        icon: GalleryVerticalEnd,
      },
    ],
  },
  {
    title: "Youtube",
    icon: Youtube,
    links: [
      {
        title: "Channels",
        url: "/youtube/channels",
        icon: Users,
      },
      {
        title: "Videos",
        url: "/youtube/videos",
        icon: Play,
      },
      {
        title: "Library",
        url: "/youtube/library",
        icon: Library,
      },
      {
        title: "Watch history",
        url: "/youtube/history",
        icon: Clock,
      },
      {
        title: "Search",
        url: "/youtube/search",
        icon: Search,
      },
      {
        title: "Settings",
        url: "/youtube/settings",
        icon: Settings,
      },
    ],
  },
  {
    kind: "guitar-tabs",
    title: "Guitar Tabs",
    icon: Guitar,
  },
  import.meta.env.MODE === "development"
    ? {
        title: "Debug",
        url: "/debug",
        icon: Bug,
      }
    : null,
].filter((item): item is SidebarEntry => item !== null);

function AppSidebarLinksGroup() {
  console.log(import.meta.env.MODE);
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {sidebarSchema.map((item) => {
            if (item.kind === "guitar-tabs") {
              return (
                <AppSidebarGuitarTabsGroup
                  key={item.title}
                  title={item.title}
                  icon={item.icon}
                />
              );
            }

            if (item.links) {
              return (
                <AppSidebarLinksSubGroup subMenu={item} key={item.title} />
              );
            }

            return (
              <SidebarMenuItem key={item.title}>
                <AppSidebarLinkButton item={item} />
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export default AppSidebarLinksGroup;
