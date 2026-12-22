import { Children, useEffect, useState, type ReactNode } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

/** 卡片共用的横向分页。只报告当前页，数据请求由各卡片自行管理。 */
export function WidgetCarousel({
  label,
  loop = false,
  children,
  onSelect,
}: {
  label: string;
  loop?: boolean;
  children: ReactNode;
  onSelect?: (index: number) => void;
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const count = Children.count(children);
  useEffect(() => {
    if (!api) return;
    const sync = () => {
      const next = api.selectedScrollSnap();
      setIndex(next);
      onSelect?.(next);
    };

    api.on("select", sync).on("reInit", sync);
    return () => {
      api.off("select", sync).off("reInit", sync);
    };
  }, [api, onSelect]);

  return (
    <Carousel
      aria-label={label}
      aria-roledescription="轮播"
      tabIndex={count > 1 ? 0 : undefined}
      className="size-full min-h-0 min-w-0 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring *:data-[slot=carousel-content]:h-full"
      opts={{ loop: loop && count > 1, watchDrag: count > 1 }}
      setApi={setApi}
    >
      <CarouselContent className="ml-0 h-full touch-pan-y">
        {Children.map(children, (child, i) => (
          <CarouselItem
            aria-label={`第 ${i + 1} 页，共 ${count} 页`}
            aria-roledescription="分页"
            aria-hidden={i !== index}
            className="grid h-full grid-rows-1 pl-0"
          >
            {child}
          </CarouselItem>
        ))}
      </CarouselContent>
      {count > 1 && (
        <div className="absolute inset-x-0 bottom-0 flex h-[10cqh] items-center justify-center">
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`切换到第 ${i + 1} 页`}
              aria-pressed={index === i}
              className="group grid h-full w-[13cqh] cursor-pointer place-items-center"
              onClick={() => api?.scrollTo(i)}
            >
              <span className="h-[2.65cqh] w-[2.65cqh] rounded-full bg-current opacity-40 transition-[width,opacity] group-aria-pressed:w-[8.5cqh] group-aria-pressed:opacity-100" />
            </button>
          ))}
        </div>
      )}
    </Carousel>
  );
}
