// Arco con puerta, el símbolo del congreso ("Saliendo de la Tumba").
export function IconoCongreso({ size = 24, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      {...props}
    >
      <path d="M5 21V11a7 7 0 0 1 14 0v10M9.5 21v-9a2.5 2.5 0 0 1 5 0v9M3 21h18" />
    </svg>
  );
}
