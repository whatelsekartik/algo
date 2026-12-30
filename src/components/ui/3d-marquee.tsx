"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";
export type MarqueeItem = { src: string; href?: string; label?: string };

export const ThreeDMarquee = ({
  images,
  items,
  className,
}: {
  images?: string[];
  items?: MarqueeItem[];
  className?: string;
}) => {
  const all: MarqueeItem[] =
    items ?? (images ?? []).map((src) => ({ src }));
  // Split the items array into 4 equal parts
  const chunkSize = Math.ceil(all.length / 4);
  const chunks = Array.from({ length: 4 }, (_, colIndex) => {
    const start = colIndex * chunkSize;
    return all.slice(start, start + chunkSize);
  });
  return (
    <div
      className={cn(
        "mx-auto block h-[600px] overflow-hidden rounded-2xl bg-black max-sm:h-100",
        className,
      )}
      style={{ backgroundColor: "#000000" }}
    >
      <div className="flex size-full items-center justify-center">
        {/* Plane centered on the box: the rotated square's projection
            (2432x1397 at full scale) overshoots the 1200x600 box on every
            side, so the wall fills it edge to edge at every breakpoint. */}
        <div className="relative size-[1720px] shrink-0 scale-50 sm:scale-75 lg:scale-100">
          <div
            style={{
              transform:
                "translate(-50%, -50%) rotateX(55deg) rotateY(0deg) rotateZ(-45deg)",
            }}
            className="absolute top-1/2 left-1/2 grid size-full grid-cols-4 gap-8 transform-3d"
          >
            {chunks.map((subarray, colIndex) => (
              <motion.div
                animate={{ y: colIndex % 2 === 0 ? 100 : -100 }}
                transition={{
                  duration: colIndex % 2 === 0 ? 10 : 15,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
                key={colIndex + "marquee"}
                className="flex flex-col items-start gap-8"
              >
                <GridLineVertical className="-left-4" offset="80px" />
                {subarray.map((item, imageIndex) => (
                  <div className="relative" key={imageIndex + item.src}>
                    <GridLineHorizontal className="-top-4" offset="20px" />
                    {item.href ? (
                      <a
                        href={item.href}
                        aria-label={item.label ?? "Open visualization"}
                        className="block rounded-lg hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400"
                      >
                        <motion.img
                          whileHover={{ y: -10 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          src={item.src}
                          alt=""
                          aria-hidden="true"
                          className="aspect-[970/700] rounded-lg object-cover ring ring-gray-950/5"
                          width={970}
                          height={700}
                        />
                      </a>
                    ) : (
                      <motion.img
                        whileHover={{ y: -10 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        src={item.src}
                        alt={`Image ${imageIndex + 1}`}
                        className="aspect-[970/700] rounded-lg object-cover ring ring-gray-950/5 hover:shadow-2xl"
                        width={970}
                        height={700}
                      />
                    )}
                  </div>
                ))}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const GridLineHorizontal = ({
  className,
  offset,
}: {
  className?: string;
  offset?: string;
}) => {
  return (
    <div
      style={
        {
          "--background": "#ffffff",
          "--color": "rgba(0, 0, 0, 0.2)",
          "--height": "1px",
          "--width": "5px",
          "--fade-stop": "90%",
          "--offset": offset || "200px", //-100px if you want to keep the line inside
          "--color-dark": "rgba(255, 255, 255, 0.2)",
          maskComposite: "exclude",
        } as React.CSSProperties
      }
      className={cn(
        "absolute left-[calc(var(--offset)/2*-1)] h-[var(--height)] w-[calc(100%+var(--offset))]",
        "bg-[linear-gradient(to_right,var(--color),var(--color)_50%,transparent_0,transparent)]",
        "[background-size:var(--width)_var(--height)]",
        "[mask:linear-gradient(to_left,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_right,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)]",
        "[mask-composite:exclude]",
        "z-30",
        "dark:bg-[linear-gradient(to_right,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]",
        className,
      )}
    ></div>
  );
};

const GridLineVertical = ({
  className,
  offset,
}: {
  className?: string;
  offset?: string;
}) => {
  return (
    <div
      style={
        {
          "--background": "#ffffff",
          "--color": "rgba(0, 0, 0, 0.2)",
          "--height": "5px",
          "--width": "1px",
          "--fade-stop": "90%",
          "--offset": offset || "150px", //-100px if you want to keep the line inside
          "--color-dark": "rgba(255, 255, 255, 0.2)",
          maskComposite: "exclude",
        } as React.CSSProperties
      }
      className={cn(
        "absolute top-[calc(var(--offset)/2*-1)] h-[calc(100%+var(--offset))] w-[var(--width)]",
        "bg-[linear-gradient(to_bottom,var(--color),var(--color)_50%,transparent_0,transparent)]",
        "[background-size:var(--width)_var(--height)]",
        "[mask:linear-gradient(to_top,var(--background)_var(--fade-stop),transparent),_linear-gradient(to_bottom,var(--background)_var(--fade-stop),transparent),_linear-gradient(black,black)]",
        "[mask-composite:exclude]",
        "z-30",
        "dark:bg-[linear-gradient(to_bottom,var(--color-dark),var(--color-dark)_50%,transparent_0,transparent)]",
        className,
      )}
    ></div>
  );
};
