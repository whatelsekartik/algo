"use client";
import { IconHome, IconBooks, IconFlask } from "@tabler/icons-react";
import { MotionConfig } from "motion/react";
import { FloatingNav } from "@/components/ui/floating-navbar";

const iconClass = "h-4 w-4 text-neutral-500 dark:text-white";
const items = [
  {
    name: "Home",
    link: "#home",
    icon: <IconHome role="img" aria-label="Home" className={iconClass} />,
  },
  {
    name: "Visual Lab",
    link: "#algorithms",
    icon: (
      <IconFlask role="img" aria-label="Visual Lab" className={iconClass} />
    ),
  },
  {
    name: "Cheat Sheets",
    link: "#cheatsheets",
    icon: (
      <IconBooks role="img" aria-label="Cheat Sheets" className={iconClass} />
    ),
  },
];

export default function HomeNavigation() {
  return (
    <MotionConfig reducedMotion="user">
      <form
        aria-label="Floating shortcuts"
        onSubmit={(e) => {
          e.preventDefault();
          location.hash = "me";
        }}
        onClick={(e) => {
          if ((e.target as Element).closest('a[href="#home"]'))
            window.scrollTo(0, 0);
        }}
      >
        <FloatingNav navItems={items} />
      </form>
    </MotionConfig>
  );
}
