export function DocumentIcon({ className = 'size-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 3.75h6.25L18 8.5v11.75H7z" />
      <path d="M13 4v5h5M10 13h5M10 16.5h5" />
    </svg>
  )
}
