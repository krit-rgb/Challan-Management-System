/** Lane-marking mark: three dashes, like the centre line of a road. */
const BrandMark = ({ size = 32 }: { size?: number }) => (
  <svg
    className="brand-mark"
    width={size}
    height={size}
    viewBox="0 0 64 64"
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="16" fill="#0c0f14" />
    <path
      d="M32 9v10M32 27v10M32 45v10"
      stroke="#ffc400"
      strokeWidth="7"
      strokeLinecap="round"
    />
  </svg>
);

export default BrandMark;
