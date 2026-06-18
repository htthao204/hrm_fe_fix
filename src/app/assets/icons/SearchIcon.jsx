export default function SearchIcon({ size = 24, color = "#FFFFFF" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
    >
        
      <circle
        cx="232"
        cy="232"
        r="160"
        stroke={color}
        strokeWidth="32"
        fill="none"
      />

      <line
        x1="338"
        y1="338"
        x2="432"
        y2="432"
        stroke={color}
        strokeWidth="32"
        strokeLinecap="round"
      />
    </svg>
  );
}
