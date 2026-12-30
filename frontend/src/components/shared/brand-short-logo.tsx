import type { ComponentProps } from "react";

/** For small places. A size that is a multiple of 15 pixels keeps every pixel sharp. */
export function BrandShortLogo(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 15 15"
      shapeRendering="crispEdges"
      aria-hidden="true"
      {...props}
    >
      <path
        className="fill-brand-blue"
        d="M0 0h2v7h-2zM0 8h2v7h-2zM2 3h5v1h-5zM2 8h3v1h-3zM2 14h3v1h-3zM4 9h2v1h-2zM4 13h2v1h-2zM5 0h2v3h-2zM5 4h2v3h-2zM5 10h2v3h-2zM8 1h2v5h-2zM9 0h5v1h-5zM9 6h5v1h-5zM9 8h2v7h-2zM11 14h4v1h-4zM13 1h2v5h-2z"
      />
    </svg>
  );
}
