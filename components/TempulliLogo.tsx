type TempulliLogoProps = {
  variant?: "info" | "tech" | "sport" | "lugina";
  size?: number;
  showName?: boolean;
  className?: string;
};

export default function TempulliLogo({
  variant = "info",
  size = 38,
  showName = true,
  className = "",
}: TempulliLogoProps) {
  const color = variant === "tech" ? "#288B5F" : variant === "sport" ? "#1D4ED8" : variant === "lugina" ? "#EA580C" : "#D41C3D";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        role="img"
        aria-label={variant === "tech" ? "TEMPULLI TECH" : variant === "sport" ? "TEMPULLI SPORT" : variant === "lugina" ? "TEMPULLI LUGINA" : "TEMPULLI INFO"}
        className="shrink-0 rounded-[7px]"
      >
        <rect width="64" height="64" fill={color} />
        <path
          d="M18.7 6.73 L18.79 48.84 L19.48 52.93 L20.44 55.36 L21.74 57.27 L23.91 59.09 L26.6 60.22 L29.99 60.83 L38.24 60.65 L45.27 59.18 L44.57 49.89 L40.06 50.32 L35.63 50.23 L33.72 49.71 L32.59 48.5 L31.81 44.68 L31.81 25.66 L42.4 25.57 L42.49 15.07 L31.81 14.81 L31.81 3 Z"
          fill="white"
        />
      </svg>

      {showName && (
        <span className="whitespace-nowrap font-black tracking-tight text-white">
          TEMPULLI<span style={{ color: variant === "tech" ? "#34c47e" : variant === "sport" ? "#3b82f6" : variant === "lugina" ? "#fb923c" : color }}>{variant === "tech" ? " TECH" : variant === "sport" ? " SPORT" : variant === "lugina" ? " LUGINA" : "."}</span>
        </span>
      )}
    </span>
  );
}