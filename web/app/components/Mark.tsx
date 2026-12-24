/**
 * The mark: rain closing in on your spot. Blue cells are the shower, the red
 * one is you. Same geometry as branding/icon.svg.
 */
const CELLS = [
  [0, 0, 4],
  [1, 0, 3],
  [2, 0, 1],
  [0, 1, 3],
  [0, 2, 1],
] as const;

export function Mark(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 3 3"
      shapeRendering="crispEdges"
      aria-hidden="true"
      {...props}
    >
      {CELLS.map(([x, y, level]) => (
        <rect
          key={`${x}${y}`}
          x={x}
          y={y}
          width="1"
          height="1"
          fill={`var(--color-rain-${level})`}
        />
      ))}
      <rect x="1" y="1" width="1" height="1" fill="var(--color-now)" />
    </svg>
  );
}
