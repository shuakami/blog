// The same ink-blue cat from the sea wall. Its back feet sit on y=23,
// the scarf follows the jump, and its tail curls from behind the haunch.
export function Cat() {
  return (
    <svg className="ink-cat" viewBox="0 0 36 24" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
      <path className="cat-tail" d="M19 20H26V18H29V15H31V11H34V17H32V20H30V22H26V23H19Z" />
      <path d="M8 2H10V4H12V6H18V4H20V2H22V8H23V14H21V16H20V19H22V23H7V19H9V16H8V14H6V8H8Z" />
      <g className="cat-snow" opacity="0">
        <path fill="#90b8e5" d="M10 5H20V7H10ZM18 2H22V4H18Z" />
        <path fill="#ecf8ff" d="M10 4H12V3H17V4H19V6H10ZM19 1H22V3H19Z" />
      </g>
      <g className="cat-eyes" fill="#ffdf7a">
        <path d="M9 9h2v3H9zM17 9h2v3h-2z" />
      </g>
      <path d="M13 12h2v1h-2z" fill="#eca085" />
      <path d="M9 15H21V17H9ZM9 16H4V18H1V20H6V18H9Z" fill="var(--scarf, var(--signal))" />
      <g className="cat-tube" display="none">
        <path fill="#dd4929" d="M7 17H22V18H26V22H23V23H6V22H3V18H7Z" />
        <path fill="#ff8853" d="M4 18H25V21H4Z" />
        <path fill="#fff3d5" d="M6 18H10V22H6ZM19 18H23V22H19Z" />
        <path fill="#ffd592" d="M11 18H18V19H11Z" />
        <path fill="currentColor" d="M9 17H12V20H9ZM17 17H20V20H17Z" />
      </g>
    </svg>
  );
}

// Suspense owns the signal. The sprite lives outside the boundary so it
// can finish exiting even when the server streams in before hydration.
export function WakeUp() {
  return <span className="wake-up sr-only" role="status">正在加载</span>;
}

export function LoadingStage() {
  return (
    <div className="loading-stage" aria-hidden>
      <div className="wake-sprite">
        <Cat />
        <svg className="tiny-sun" viewBox="0 0 16 16" aria-hidden>
          <path fill="var(--signal)" d="M7 0H9V4H11V6H16V9H11V11H9V16H7V11H5V9H0V6H5V4H7Z" />
        </svg>
      </div>
    </div>
  );
}
