import { BrandMark } from "@/components/BrandMark";

export function PageLoader() {
  return (
    <main
      id="main"
      aria-busy="true"
      className="flex min-h-[calc(100svh-4.5rem)] flex-1 items-center justify-center"
    >
      <BrandMark className="size-14 motion-safe:animate-pulse" />
    </main>
  );
}
