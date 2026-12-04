const PETAL_COLORS = ['#FF4F8B', '#FFC93C', '#8B6CF0', '#FF7A2F', '#E11D48'];

export function PetaliaMark({ className }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className ?? 'size-9 shrink-0'} aria-hidden="true" focusable="false">
      {PETAL_COLORS.map((color, index) => (
        <ellipse key={color} cy="-24" rx="15" ry="24" fill={color} transform={`rotate(${index * 72})`} />
      ))}
      <circle r="8" fill="#2A0E1A" />
    </svg>
  );
}
