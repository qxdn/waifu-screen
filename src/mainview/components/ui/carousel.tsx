import * as React from "react";
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import type { EmblaCarouselType, EmblaOptionsType, EmblaPluginType } from "embla-carousel";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CarouselApi = UseEmblaCarouselType[1];
interface UseCarouselParameters {
	opts?: EmblaOptionsType;
	plugins?: EmblaPluginType[];
	orientation?: "horizontal" | "vertical";
	setApi?: (api: CarouselApi) => void;
	showArrows?: boolean;
}

interface CarouselContextProps {
	carouselRef: ReturnType<typeof useEmblaCarousel>[0];
	api: ReturnType<typeof useEmblaCarousel>[1];
	opts: EmblaOptionsType;
	orientation: "horizontal" | "vertical";
	scrollPrev: () => void;
	scrollNext: () => void;
}

const CarouselContext = React.createContext<CarouselContextProps | null>(null);

function useCarousel() {
	const context = React.useContext(CarouselContext);
	if (!context) throw new Error("useCarousel must be used within a <Carousel />");
	return context;
}

function Carousel({
	orientation = "horizontal",
	opts,
	plugins,
	setApi,
	showArrows = false,
	className,
	children,
	...props
}: React.ComponentProps<"div"> & UseCarouselParameters) {
	const [carouselRef, api] = useEmblaCarousel(
		{ ...opts, axis: orientation === "horizontal" ? "x" : "y" },
		plugins,
	);
	const scrollPrev = React.useCallback(() => api?.scrollPrev(), [api]);
	const scrollNext = React.useCallback(() => api?.scrollNext(), [api]);

	const handleKeyDown = React.useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
		if (event.key === "ArrowLeft") {
			event.preventDefault();
			scrollPrev();
		} else if (event.key === "ArrowRight") {
			event.preventDefault();
			scrollNext();
		}
	}, [scrollNext, scrollPrev]);

	React.useEffect(() => {
		if (!api || !setApi) return;
		setApi(api);
	}, [api, setApi]);

	return (
		<CarouselContext.Provider value={{ carouselRef, api, opts: opts ?? {}, orientation, scrollPrev, scrollNext }}>
			<div
				role="region"
				aria-roledescription="carousel"
				data-slot="carousel"
				onKeyDownCapture={handleKeyDown}
				className={cn("relative", className)}
				{...props}
			>
				{children}
				{showArrows && (
					<>
						<CarouselPrevious />
						<CarouselNext />
					</>
				)}
			</div>
		</CarouselContext.Provider>
	);
}

const CarouselContent = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
	({ className, ...props }, ref) => {
		const { carouselRef, orientation } = useCarousel();
		return (
			<div ref={carouselRef} className="overflow-hidden">
				<div
					ref={ref}
					className={cn(
						"flex",
						orientation === "horizontal" ? "-ml-4" : "-mt-4 flex-col",
						className,
					)}
					{...props}
				/>
			</div>
		);
	},
);
CarouselContent.displayName = "CarouselContent";

const CarouselItem = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
	({ className, ...props }, ref) => {
		const { orientation } = useCarousel();
		return (
			<div
				ref={ref}
				role="group"
				aria-roledescription="slide"
				className={cn(
					"min-w-0 shrink-0 grow-0 basis-full",
					orientation === "horizontal" ? "pl-4" : "pt-4",
					className,
				)}
				{...props}
			/>
		);
	},
);
CarouselItem.displayName = "CarouselItem";

function CarouselPrevious({ className, ...props }: React.ComponentProps<typeof Button>) {
	const { scrollPrev } = useCarousel();
	return (
		<Button
			data-slot="carousel-previous"
			className={cn("carousel-arrow carousel-arrow-previous", className)}
			variant="outline"
			size="icon-lg"
			aria-label="上一张"
			title="上一张"
			onClick={scrollPrev}
			{...props}
		>
			<ChevronLeft data-icon="inline-start" />
		</Button>
	);
}

function CarouselNext({ className, ...props }: React.ComponentProps<typeof Button>) {
	const { scrollNext } = useCarousel();
	return (
		<Button
			data-slot="carousel-next"
			className={cn("carousel-arrow carousel-arrow-next", className)}
			variant="outline"
			size="icon-lg"
			aria-label="下一张"
			title="下一张"
			onClick={scrollNext}
			{...props}
		>
			<ChevronRight data-icon="inline-start" />
		</Button>
	);
}

export { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext, useCarousel };
export type { CarouselApi, EmblaCarouselType };
