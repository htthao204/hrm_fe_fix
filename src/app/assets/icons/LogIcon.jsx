export default function LogIcon({ size = 24, color = "#FFFFFF" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
    >
      <rect
        x="64"
        y="64"
        width="384"
        height="384"
        stroke={color}
        strokeWidth="32"
        fill="none"
        rx="16"
        ry="16"
      />

      <line x1="192" y1="176" x2="352" y2="176" stroke={color} strokeWidth="28" />
      <line x1="192" y1="256" x2="352" y2="256" stroke={color} strokeWidth="28" />
      <line x1="192" y1="336" x2="352" y2="336" stroke={color} strokeWidth="28" />

      <rect x="128" y="160" width="28" height="28" fill={color} />
      <rect x="128" y="240" width="28" height="28" fill={color} />
      <rect x="128" y="320" width="28" height="28" fill={color} />

      <path
        d="M192 352 L160 384 L192 384 Z"
        fill={color}
      />
    </svg>
  );
}
