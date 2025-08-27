import { useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const CategoryTabs = ({ categories, selectedCategory, onSelectCategory }) => {
    const scrollContainerRef = useRef(null); // The scrollable container
    const activeRef = useRef(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    // Auto-scroll to active tab
    useEffect(() => {
        if (activeRef.current && scrollContainerRef.current) {
            const parent = scrollContainerRef.current;
            const child = activeRef.current;
            const offset =
                child.offsetLeft - parent.offsetLeft - parent.clientWidth / 2 + child.clientWidth / 2;

            parent.scrollTo({ left: offset, behavior: "smooth" });
        }
    }, [selectedCategory]);

    // Check scroll positions
    useEffect(() => {
        const el = scrollContainerRef.current;
        const checkScroll = () => {
            if (!el) return;
            setCanScrollLeft(el.scrollLeft > 0);
            setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth);
        };

        if (el) {
            checkScroll();
            el.addEventListener("scroll", checkScroll);
            window.addEventListener("resize", checkScroll);
            return () => {
                el.removeEventListener("scroll", checkScroll);
                window.removeEventListener("resize", checkScroll);
            };
        }
    }, []);

    const scroll = (dir) => {
        const el = scrollContainerRef.current;
        el.scrollBy({ left: dir === "left" ? -150 : 150, behavior: "smooth" });
    };

    return (
        <div className="relative mb-8">
            {/* Left arrow */}
            {canScrollLeft && (
                <button
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-transparent border-2 border-primary text-primary shadow-md rounded-full p-1 md:hidden"
                    onClick={() => scroll("left")}
                >
                    <FaChevronLeft size={18} />
                </button>
            )}

            {/* Scrollable container */}
            <div
                ref={scrollContainerRef}
                className="overflow-x-auto md:overflow-visible px-6 hide-scrollbar"
                style={{
                    WebkitOverflowScrolling: "touch",
                    scrollbarWidth: "none",
                }}
            >
                <div className="flex gap-3 md:flex-wrap whitespace-nowrap w-max">
                    {categories.map((category) => (
                        <button
                            key={category}
                            ref={selectedCategory === category ? activeRef : null}
                            onClick={() => onSelectCategory(category)}
                            className={`px-4 py-2 rounded-full transition-all shrink-0 ${selectedCategory === category
                                ? "bg-blue-500 text-white"
                                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                                }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </div>

            {/* Right arrow */}
            {canScrollRight && (
                <button
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-transparent border-2 border-primary text-primary shadow-md rounded-full p-1 md:hidden"
                    onClick={() => scroll("right")}
                >
                    <FaChevronRight size={18} />
                </button>
            )}
        </div>
    );
};

export default CategoryTabs;
