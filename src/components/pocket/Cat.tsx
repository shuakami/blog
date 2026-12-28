// The same ink-blue cat from the sea wall. Its back feet sit on y=23,
// the scarf follows the jump, and its tail curls from behind the haunch.
export function Cat() {
  return (
    <svg className="ink-cat" viewBox="0 0 36 24" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
      <path className="cat-tail" d="M19 20H26V18H29V15H31V11H34V17H32V20H30V22H26V23H19Z" />
      <path d="M8 2H10V4H12V6H18V4H20V2H22V8H23V14H21V16H20V19H22V23H7V19H9V16H8V14H6V8H8Z" />
      <g className="cat-sprout" display="none">
        <path fill="#34885b" d="M14 6V1H12V0H15V-2H17V1H16V6Z" />
        <path fill="#51ad62" d="M15 2H10V1H8V-1H7V-4H11V-3H13V-2H15ZM16 0V-3H18V-5H20V-6H24V-3H23V-1H21V0Z" />
        <path fill="#9add59" d="M7 -4H11V-3H13V-2H10V-3H7ZM17 -2V-3H18V-5H20V-6H24V-5H21V-4H19V-2Z" />
        <g className="cat-bloom" opacity="0">
          <path fill="#fc82a0" d="M14 -10H17V-8H19V-5H17V-3H14V-5H12V-8H14Z" />
          <path fill="#ffb3bb" d="M14 -10H17V-9H14ZM12 -8H14V-7H12Z" />
          <path fill="#ffdb59" d="M14 -8H17V-5H14Z" />
        </g>
      </g>
      <g className="cat-maple" display="none">
        <path fill="#b84925" d="M14 6H17V5H19V3H21V4H22V5H20V6H18V7H14Z" />
        <path fill="#e96325" d="M19 5V3H16V2H15V1H17V-1H19V-4H20V-3H21V-2H22V-4H24V-6H25V-3H26V-2H25V0H28V1H27V2H25V3H27V4H25V5H22V6H20V5Z" />
        <path fill="#ffa837" d="M19 3V1H17V0H20V1H21V0H22V-2H23V-4H24V-2H23V0H22V2H25V3H21V4H19Z" />
      </g>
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
