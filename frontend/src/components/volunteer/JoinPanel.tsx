"use client";

import { useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { VolunteerForm } from "@/components/forms/VolunteerForm";
import { cn } from "@/lib/utils";

export interface JoinPhoto {
  /** The interest that brings this photo up; the first photo is shown before any choice. */
  id: string;
  photo: StaticImageData | string;
  focus?: string;
}

/** The form beside a photo of the work: ticking an interest wipes in the photo of that sewa. */
export function JoinPanel({ photos, children }: { photos: JoinPhoto[]; children: React.ReactNode }) {
  // Photos in the order they were asked for; the last one lies on top.
  const [stack, setStack] = useState([photos[0].id]);
  const top = stack[stack.length - 1];

  const onChange = (e: React.FormEvent<HTMLDivElement>) => {
    const input = e.target as HTMLInputElement;
    if (input.name !== "interests") return;
    setStack((now) => {
      const rest = now.filter((id) => id !== input.value);
      return input.checked ? [...rest, input.value] : rest;
    });
  };

  return (
    <div className="grid overflow-hidden rounded-3xl bg-white shadow-warm-lg lg:grid-cols-[5fr_7fr]">
      <div className="relative isolate flex min-h-60 flex-col justify-end overflow-hidden bg-night p-6 text-ivory md:min-h-72 md:p-8">
        {photos.map(({ id, photo, focus }) => {
          const place = stack.indexOf(id);
          return (
            <div
              key={id}
              aria-hidden="true"
              style={{ zIndex: place - photos.length * 2 }}
              className={cn(
                "absolute inset-0 overflow-hidden transition-[clip-path] duration-1000 ease-in-out-quart motion-reduce:transition-none",
                place >= 0 ? "[clip-path:inset(0%_0%_0%_0%)]" : "[clip-path:inset(100%_0%_0%_0%)]",
              )}
            >
              <Image
                src={photo}
                alt=""
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className={cn(
                  "object-cover transition-transform duration-[1600ms] ease-out-expo motion-reduce:transition-none",
                  id === top ? "scale-100" : "scale-[1.18]",
                  focus,
                )}
              />
            </div>
          );
        })}
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-[1] bg-[linear-gradient(0deg,rgb(23_16_11/0.92),rgb(23_16_11/0.6)_38%,transparent_75%)]"
        />
        {children}
      </div>
      <div className="p-5 sm:p-7 lg:p-8" onChange={onChange}>
        <VolunteerForm />
      </div>
    </div>
  );
}
