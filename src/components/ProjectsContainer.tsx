import { AnimatePresence, domMax, LazyMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { useState } from "react";
import { Collapsible, CollapsibleTrigger } from "@/components/ui/collapsible.tsx";
import type { ProjectSummary } from "@/model/projects";
import PixelDiamondIcon from "./icons/PixelDiamondIcon";
import ProjectCard from "./ProjectCard";

export const RemainingProjects = ({ projects }: { projects: ProjectSummary[] }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <LazyMotion features={domMax} strict>
      <Collapsible open={isOpen} onOpenChange={setIsOpen} className="col-span-full w-full">
        <div className="flex w-full items-center justify-center">
          <CollapsibleTrigger asChild>
            <button
              type="button"
              aria-label={isOpen ? "Show fewer projects" : "Show more projects"}
              className="relative flex flex-col items-center group cursor-pointer bg-transparent border-none p-2 outline-none transition duration-300 ease-in-out hover:scale-110 focus-visible:scale-110"
            >
              <m.div
                className="relative"
                animate={{
                  y: [0, 5, 0],
                }}
                transition={{
                  repeat: Number.POSITIVE_INFINITY,
                  repeatType: "reverse",
                  duration: 1.2,
                  ease: "easeInOut",
                }}
              >
                <m.div
                  animate={{
                    rotate: isOpen ? 180 : 0,
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    rotate: { duration: 0.5 },
                    scale: {
                      repeat: Number.POSITIVE_INFINITY,
                      repeatType: "reverse",
                      duration: 1.2,
                      ease: "easeInOut",
                      delay: 0.1,
                    },
                  }}
                >
                  <PixelDiamondIcon className="size-6 text-accent-bright" />
                </m.div>
              </m.div>
            </button>
          </CollapsibleTrigger>
        </div>

        <AnimatePresence initial={false}>
          {isOpen && (
            <m.div
              layout
              className="w-full overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <div className="grid grid-cols-1 items-stretch gap-6 pt-8 sm:grid-cols-2">
                {projects.map((project, index) => (
                  <m.div
                    key={project.slug}
                    className="h-full"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: {
                        delay: index * 0.1,
                        duration: 0.3,
                      },
                    }}
                  >
                    <ProjectCard project={project} />
                  </m.div>
                ))}
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </Collapsible>
    </LazyMotion>
  );
};

export const InitialProject = ({ project }: { project: ProjectSummary }) => {
  return (
    <LazyMotion features={domMax} strict>
      <ProjectCard project={project} />
    </LazyMotion>
  );
};
