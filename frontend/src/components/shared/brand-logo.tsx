import type { ComponentProps } from "react";

/** A height that is a multiple of 7 pixels keeps every pixel of the logo sharp. */
export function BrandLogo(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 55 7"
      shapeRendering="crispEdges"
      aria-hidden="true"
      {...props}
    >
      <path
        className="fill-brand-blue"
        d="M0 0h2v7h-2zM2 3h5v1h-5zM5 0h2v3h-2zM5 4h2v3h-2z"
      />
      <path
        className="fill-brand-yellow"
        d="M8 3h2v3h-2zM9 2h5v1h-5zM9 6h5v1h-5zM13 3h2v3h-2z"
      />
      <path
        className="fill-brand-plum"
        d="M16 3h2v3h-2zM17 2h6v1h-6zM17 6h6v1h-6zM21 0h2v2h-2zM21 3h2v3h-2z"
      />
      <path
        className="fill-brand-purple"
        d="M25 6h6v1h-6zM26 0h3v1h-3zM27 1h2v5h-2z"
      />
      <path
        className="fill-foreground"
        d="M32 0h2v7h-2zM34 3h5v1h-5zM37 0h2v3h-2zM37 4h2v3h-2zM40 2h2v4h-2zM41 6h6v1h-6zM45 2h2v4h-2zM48 0h2v6h-2zM49 6h5v1h-5zM50 2h4v1h-4zM53 3h2v3h-2z"
      />
    </svg>
  );
}
