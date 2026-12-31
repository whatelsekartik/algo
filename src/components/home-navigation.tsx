"use client";
import { useState } from "react";
import { IconHome, IconBooks, IconFlask } from "@tabler/icons-react";
import { Menu, Moon, Search, SlidersHorizontal, Sun, X } from "lucide-react";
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
  // On small screens the three utility buttons collapse behind one toggle
  // anchored to the right edge of the floating navbar row. The expanded
  // cluster is a short horizontal pill the learner opens deliberately, so
  // it can never sit permanently over lesson controls, cheat-sheet
  // toolbars or page headings. On large screens the cluster stays visible
  // exactly as before.
  const [expanded, setExpanded] = useState(false);
  const hasUtilities = Boolean(onToggleTheme || onSearch || onOpenMenu);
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
        {hasUtilities && (
          <div
            className="fixed right-2 z-[5000] flex flex-col items-end gap-2 max-[360px]:right-1 sm:right-4 lg:top-10 lg:right-6 lg:flex-row lg:items-center"
            style={{
              top: "max(2.5rem, calc(env(safe-area-inset-top, 0px) + 2.5rem))",
            }}
          >
            <button
              type="button"
              title={expanded ? "Hide shortcuts" : "Show search, theme and menu"}
              aria-label={expanded ? "Hide shortcuts" : "Show shortcuts"}
              aria-expanded={expanded}
              aria-controls="floating-shortcuts"
              onClick={() => setExpanded((v) => !v)}
              className={clusterButtonClass + " lg:hidden"}
            >
              {expanded ? <X size={18} /> : <SlidersHorizontal size={18} />}
            </button>
            <div
              id="floating-shortcuts"
              className={
                (expanded ? "flex" : "hidden") +
                " gap-2 lg:flex lg:flex-row"
              }
            >
              {onSearch && (
                <button
                  type="button"
                  title="Search"
                  aria-label="Search"
                  onClick={() => {
                    setExpanded(false);
                    onSearch();
                  }}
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
                  onClick={() => {
                    setExpanded(false);
                    onOpenMenu();
                  }}
                  className={clusterButtonClass}
                >
                  <Menu size={18} />
                </button>
              )}
            </div>
          </div>
        )}
      </form>
    </MotionConfig>
  );
}
