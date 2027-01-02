import type { ComponentProps } from "react";

/** For small places, where the logo doesn't fit. */
export function BrandShortLogo(props: ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      {...props}
    >
      <path
        className="fill-brand-blue"
        d="M1 1h3v10h-3zM4 5h4v2h-4zM8 1h3v10h-3z"
      />
      <path
        className="fill-brand-blue"
        d="M13 3h3v6h-3zM14 1h8v2h-8zM14 9h8v2h-8zM20 3h3v6h-3z"
      />
      <path
        className="fill-brand-blue"
        d="M1 13h3v10h-3zM4 13h4v2h-4zM4 21h4v2h-4zM7 15h3v1h-3zM7 20h3v1h-3zM8 16h3v4h-3z"
      />
      <path className="fill-brand-blue" d="M14 13h3v10h-3zM17 21h6v2h-6z" />
    </svg>
  );
}
