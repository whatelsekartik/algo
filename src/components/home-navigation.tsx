"use client";
import { IconHome, IconBooks, IconFlask } from "@tabler/icons-react";
import { Menu, Moon, Search, Sun } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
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
    icon: <IconFlask role="img" aria-label="Visual Lab" className={iconClass} />,
  },
  {
    name: "Cheat Sheets",
    link: "#cheatsheets",
    icon: <IconBooks role="img" aria-label="Cheat Sheets" className={iconClass} />,
  },
];

const clusterButtonClass =
  "flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/80 text-neutral-600 shadow-lg shadow-black/10 backdrop-blur-md transition hover:text-neutral-900 dark:bg-black/50 dark:text-neutral-300 dark:hover:text-white";

export default function HomeNavigation({
  account = false,
  light = false,
  onToggleTheme,
  onSearch,
  onOpenMenu,
}: {
  account?: boolean;
  light?: boolean;
  onToggleTheme?: () => void;
  onSearch?: () => void;
  onOpenMenu?: () => void;
}) {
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
        <FloatingNav account={account} navItems={items} />
        {(onToggleTheme || onSearch || onOpenMenu) && (
          <div className="relative pt-6 justify-center z-[4900] flex gap-2 lg:fixed lg:pt-0 lg:top-10 lg:right-6 lg:flex-row">
            {onSearch && (
              <button
                type="button"
                title="Search"
                aria-label="Search"
                onClick={onSearch}
                className={clusterButtonClass}
              >
                <Search size={18} />
              </button>
            )}
            {onToggleTheme && (
              <button
                type="button"
                title="Toggle theme"
                aria-label="Toggle theme"
                onClick={onToggleTheme}
                className={clusterButtonClass}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={light ? "moon" : "sun"}
                    className="flex"
                    initial={{ opacity: 0, rotate: -60, scale: 0.6 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 60, scale: 0.6 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    {light ? <Moon size={18} /> : <Sun size={18} />}
                  </motion.span>
                </AnimatePresence>
              </button>
            )}
            {onOpenMenu && (
              <button
                type="button"
                title="Menu"
                aria-label="Menu"
                onClick={onOpenMenu}
                className={clusterButtonClass}
              >
                <Menu size={18} />
              </button>
            )}
          </div>
        )}
      </form>
    </MotionConfig>
  );
}
