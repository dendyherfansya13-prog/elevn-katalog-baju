import type { ProductCategory } from "@/lib/catalog";

interface ApparelIllustrationProps {
  category: ProductCategory;
  name: string;
  index?: number;
}

const PALETTES = [
  { fill: "#4B4641", stroke: "#2D2A26", accent: "#C9BFB3" },
  { fill: "#8C9284", stroke: "#555B4E", accent: "#E1DFD8" },
  { fill: "#5A453B", stroke: "#382923", accent: "#D5C5B8" },
  { fill: "#2B2D30", stroke: "#17181A", accent: "#B8B4AC" },
  { fill: "#9B7346", stroke: "#694B2B", accent: "#E8DDD0" },
  { fill: "#6D6963", stroke: "#44413D", accent: "#DFDBD3" },
];

function pickPalette(name: string, index: number) {
  let hash = index;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % 997;
  }
  return PALETTES[Math.abs(hash) % PALETTES.length];
}

export function ApparelIllustration({
  category,
  name,
  index = 0,
}: ApparelIllustrationProps) {
  const palette = pickPalette(name, index);

  if (category === "Outerwear") {
    return (
      <svg
        viewBox="0 0 180 180"
        className="h-36 w-36 drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M54 36L72 28H108L126 36L154 64L138 86L124 74V148H56V74L42 86L26 64L54 36Z"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M72 28L90 48L108 28"
          fill={palette.accent}
          stroke={palette.stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line
          x1="90"
          y1="48"
          x2="90"
          y2="148"
          stroke={palette.stroke}
          strokeWidth="2"
        />
        <rect
          x="64"
          y="78"
          width="18"
          height="22"
          rx="2"
          fill={palette.accent}
          fillOpacity="0.22"
          stroke={palette.stroke}
          strokeWidth="1.8"
        />
        <rect
          x="98"
          y="78"
          width="18"
          height="22"
          rx="2"
          fill={palette.accent}
          fillOpacity="0.22"
          stroke={palette.stroke}
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  if (category === "Pants") {
    return (
      <svg
        viewBox="0 0 180 180"
        className="h-36 w-36 drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M58 28H122L130 152H98L90 82L82 152H50L58 28Z"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <line
          x1="57"
          y1="42"
          x2="123"
          y2="42"
          stroke={palette.stroke}
          strokeWidth="2"
        />
        <line
          x1="90"
          y1="28"
          x2="90"
          y2="56"
          stroke={palette.stroke}
          strokeWidth="2"
        />
        <rect
          x="53"
          y="82"
          width="16"
          height="24"
          rx="2"
          fill={palette.accent}
          fillOpacity="0.22"
          stroke={palette.stroke}
          strokeWidth="1.8"
        />
        <rect
          x="111"
          y="82"
          width="16"
          height="24"
          rx="2"
          fill={palette.accent}
          fillOpacity="0.22"
          stroke={palette.stroke}
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  if (category === "Accessories") {
    return (
      <svg
        viewBox="0 0 180 180"
        className="h-36 w-36 drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M68 62C68 42 78 30 90 30C102 30 112 42 112 62"
          stroke={palette.stroke}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M46 62H134L128 148H52L46 62Z"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <line
          x1="48"
          y1="82"
          x2="132"
          y2="82"
          stroke={palette.accent}
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <rect
          x="74"
          y="96"
          width="32"
          height="20"
          rx="2"
          fill={palette.accent}
          fillOpacity="0.35"
          stroke={palette.stroke}
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  // Tops (default)
  return (
    <svg
      viewBox="0 0 180 180"
      className="h-36 w-36 drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M54 34L72 28C76 37 83 41 90 41C97 41 104 37 108 28L126 34L152 60L135 80L122 68V148H58V68L45 80L28 60L54 34Z"
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M72 28C76 37 83 41 90 41C97 41 104 37 108 28"
        stroke={palette.accent}
        strokeWidth="2.2"
      />
      <rect
        x="98"
        y="68"
        width="16"
        height="18"
        rx="2"
        fill={palette.accent}
        fillOpacity="0.22"
        stroke={palette.stroke}
        strokeWidth="1.8"
      />
    </svg>
  );
}
