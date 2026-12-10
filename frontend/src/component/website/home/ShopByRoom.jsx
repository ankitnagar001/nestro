import Link from "next/link";
import React from "react";

const fallbackImages = [
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
];

export default function ShopByRoom({ rooms = [] }) {
  const activeRooms = (rooms || []).filter((r) => r.status !== false).slice(0, 5);
  if (activeRooms.length === 0) return null;

  const desktopGridClass =
    activeRooms.length === 1
      ? "md:grid-cols-1 h-[320px]"
      : activeRooms.length === 2
      ? "md:grid-cols-2 h-[320px]"
      : activeRooms.length === 3
      ? "md:grid-cols-3 md:grid-rows-2 h-[380px]"
      : "md:grid-cols-3 md:grid-rows-2 h-[380px]";

  return (
    <section>
      <div className="flex justify-between items-end mb-6">
        <div>
          <p className="text-[11px] tracking-[1.8px] uppercase text-[#8b5e3c] mb-1">
            Explore
          </p>
          <h2 className="text-2xl md:text-3xl font-normal text-[#1e1e1e]">
            Shop by Room
          </h2>
        </div>

        <Link
          href="/store"
          className="text-[13px] text-[#8b5e3c] border-b border-[#c6a27e] pb-px hover:opacity-80"
        >
          View all
        </Link>
      </div>

      {/* Mobile */}
      <div className="flex md:hidden flex-col gap-4">
        {activeRooms.map((room, index) => (
          <Link
            key={room._id}
            href={`/store?room=${room.slug}`}
            className="relative h-[200px] rounded-xl overflow-hidden group"
          >
            <img
              src={fallbackImages[index % fallbackImages.length]}
              alt={room.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
            <div className="absolute bottom-4 left-4">
              <p className="text-lg font-medium text-white">{room.name}</p>
              <p className="text-xs text-white/75">Explore collection</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Desktop */}
      <div className={`hidden md:grid gap-4 ${desktopGridClass}`}>
        {activeRooms.map((room, index) => {
          let spanClass = "";
          if (activeRooms.length === 3 && index === 0) {
            spanClass = "col-span-2 row-span-2";
          } else if (activeRooms.length >= 4 && index === 0) {
            spanClass = "col-span-1 row-span-2";
          }

          return (
            <Link
              key={room._id}
              href={`/store?room=${room.slug}`}
              className={`relative rounded-xl overflow-hidden group ${spanClass}`}
            >
              <img
                src={fallbackImages[index % fallbackImages.length]}
                alt={room.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
              <div className="absolute bottom-4 left-4">
                <p className="text-lg font-medium text-white">{room.name}</p>
                <p className="text-xs text-white/75">Explore collection</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
