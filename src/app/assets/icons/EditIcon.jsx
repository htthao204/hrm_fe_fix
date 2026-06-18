export default function EditIcon({ size = 24, color = "#3B61BF" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
    >
      <path
        d="M128 100h-32c-17.7 0-32 14.3-32 32v288c0 17.7 14.3 32 32 32h288c17.7 0 32-14.3 32-32V288"
        stroke={color}
        strokeWidth="36"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M364 72a24 24 0 0 1 34 0l42 42a24 24 0 0 1 0 34L232 356l-72 16 16-72L364 72z"
        stroke={color}
        strokeWidth="36"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}