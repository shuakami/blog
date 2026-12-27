// Kubai Icons 0.35.2. Native two-tone mono paths, plus layered thumbs.
// See KUBAI-LICENSE and KUBAI-THIRD-PARTY-NOTICES.txt.
import { useId, type SVGProps, type ReactNode } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };
export function icon(name: string, paths: ReactNode | ((id: string) => ReactNode), viewBox = '0 0 16 16') {
  function Kubai({ size = 18, strokeWidth: _width, fill: _fill, stroke: _stroke, ...rest }: IconProps) {
    const id = useId();
    return (
      <svg viewBox={viewBox} width={size} height={size} aria-hidden="true" data-kubai={name} fill="none" {...rest}>
        {typeof paths === 'function' ? paths(id) : paths}
      </svg>
    );
  }
  Kubai.displayName = name;
  return Kubai;
}
export const Check = icon(
  'circle-check',
  <>
    <g>
      <g>
        <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
      </g>
      <g>
        <path
          d="M5.25 7.75L7.25 9.75L10.75 6.25"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  </>,
);
export const Ellipsis = icon(
  'more-horizontal',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M1 8C1 5.791 2.791 4 5 4L11 4C13.209 4 15 5.791 15 8L15 8C15 10.209 13.209 12 11 12L5 12C2.791 12 1 10.209 1 8Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path d="M4 8A1 1 0 1 1 6 8A1 1 0 1 1 4 8Z" fill="currentColor" />
      </g>
      <g>
        <path d="M7 8A1 1 0 1 1 9 8A1 1 0 1 1 7 8Z" fill="currentColor" />
      </g>
      <g>
        <path d="M10 8A1 1 0 1 1 12 8A1 1 0 1 1 10 8Z" fill="currentColor" />
      </g>
    </g>
  </>,
);
export const Mail = icon('mail', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-g0'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M1 7C1 5.143 1 3.964 1.732 3.232C2.464 2.5 3.643 2.5 5.5 2.5L10.5 2.5C12.357 2.5 13.536 2.5 14.268 3.232C15 3.964 15 5.143 15 7L15 9C15 10.857 15 12.036 14.268 12.768C13.536 13.5 12.357 13.5 10.5 13.5L5.5 13.5C3.643 13.5 2.464 13.5 1.732 12.768C1 12.036 1 10.857 1 9Z"
            fill="#000"
            stroke="#000"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      </mask>
      <clipPath id={id + '-d-c1'} clipPathUnits="userSpaceOnUse">
        <path d="M-0.75 -0.75A8.75 8.75 0 1 1 16.75 -0.75A8.75 8.75 0 1 1 -0.75 -0.75Z" />
      </clipPath>
    </defs>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M1 7C1 5.143 1 3.964 1.732 3.232C2.464 2.5 3.643 2.5 5.5 2.5L10.5 2.5C12.357 2.5 13.536 2.5 14.268 3.232C15 3.964 15 5.143 15 7L15 9C15 10.857 15 12.036 14.268 12.768C13.536 13.5 12.357 13.5 10.5 13.5L5.5 13.5C3.643 13.5 2.464 13.5 1.732 12.768C1 12.036 1 10.857 1 9Z"
          fill="currentColor"
        />
      </g>
      <g>
        <g clipPath={'url(#' + id + '-d-c1)'}>
          <path
            d="M1 7C1 5.143 1 3.964 1.732 3.232C2.464 2.5 3.643 2.5 5.5 2.5L10.5 2.5C12.357 2.5 13.536 2.5 14.268 3.232C15 3.964 15 5.143 15 7L15 9C15 10.857 15 12.036 14.268 12.768C13.536 13.5 12.357 13.5 10.5 13.5L5.5 13.5C3.643 13.5 2.464 13.5 1.732 12.768C1 12.036 1 10.857 1 9Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>
  </>
));
export const Moon = icon(
  'moon',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M6.921 1.084A7 7 0 1 0 14.916 9.079A0.5 0.5 0 0 0 14.07 8.648A4.75 4.75 0 0 1 7.352 1.93A0.5 0.5 0 0 0 6.921 1.084Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M3.75 9.5A4.5 4.5 0 0 0 6.5 12.25"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  </>,
);
export const Pause = icon(
  'pause',
  <>
    <g>
      <g>
        <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
      </g>
      <g>
        <path
          d="M5.25 6C5.25 5.448 5.698 5 6.25 5L6.25 5C6.802 5 7.25 5.448 7.25 6L7.25 10C7.25 10.552 6.802 11 6.25 11L6.25 11C5.698 11 5.25 10.552 5.25 10Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M8.75 6C8.75 5.448 9.198 5 9.75 5L9.75 5C10.302 5 10.75 5.448 10.75 6L10.75 10C10.75 10.552 10.302 11 9.75 11L9.75 11C9.198 11 8.75 10.552 8.75 10Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const Play = icon(
  'play',
  <>
    <g>
      <g>
        <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
      </g>
      <g>
        <path
          d="M5.75 7.289C5.75 5.931 5.75 5.235 6.27 4.95C6.79 4.666 7.377 5.041 8.52 5.773L9.631 6.484C10.609 7.11 11.145 7.453 11.145 8C11.145 8.547 10.609 8.89 9.631 9.516L8.52 10.227C7.377 10.959 6.79 11.334 6.27 11.05C5.75 10.765 5.75 10.069 5.75 8.711Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const Rss = icon(
  'rss',
  <>
    <g transform="translate(8 8) scale(1.083) translate(-8 -8)">
      <g>
        <g>
          <path
            opacity="0.4"
            d="M2 6.5C2 4.643 2 3.464 2.732 2.732C3.464 2 4.643 2 6.5 2L9.5 2C11.357 2 12.536 2 13.268 2.732C14 3.464 14 4.643 14 6.5L14 9.5C14 11.357 14 12.536 13.268 13.268C12.536 14 11.357 14 9.5 14L6.5 14C4.643 14 3.464 14 2.732 13.268C2 12.536 2 11.357 2 9.5Z"
            fill="currentColor"
          />
        </g>
        <g>
          <path d="M3.75 10.75A1.5 1.5 0 1 1 6.75 10.75A1.5 1.5 0 1 1 3.75 10.75Z" fill="currentColor" />
        </g>
        <g>
          <path
            d="M5.25 7.5A3.25 3.25 0 0 1 8.5 10.75"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.154"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <g>
          <path
            d="M5.25 5A5.75 5.75 0 0 1 11 10.75"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.154"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>
  </>,
);
export const Search = icon('search', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-g1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M1 6.75A5.75 5.75 0 1 1 12.5 6.75A5.75 5.75 0 1 1 1 6.75Z"
            fill="#000"
            stroke="#000"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      </mask>
      <mask id={id + '-d-o1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path d="M1 6.75A5.75 5.75 0 1 1 12.5 6.75A5.75 5.75 0 1 1 1 6.75Z" fill="#000" />
      </mask>
    </defs>
    <g>
      <g mask={'url(#' + id + '-d-o1)'}>
        <g mask={'url(#' + id + '-d-g1)'}>
          <g>
            <path
              d="M10.379 10.379C10.867 9.891 11.658 9.891 12.146 10.379L14.621 12.854C15.109 13.342 15.109 14.133 14.621 14.621L14.621 14.621C14.133 15.109 13.342 15.109 12.854 14.621L10.379 12.146C9.891 11.658 9.891 10.867 10.379 10.379Z"
              fill="currentColor"
            />
          </g>
        </g>
      </g>
      <g>
        <path opacity="0.4" d="M1 6.75A5.75 5.75 0 1 1 12.5 6.75A5.75 5.75 0 1 1 1 6.75Z" fill="currentColor" />
      </g>
      <g>
        <path
          d="M4 7A3 3 0 0 1 7 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  </>
));
export const SkipBack = icon(
  'skip-back',
  <>
    <g>
      <g>
        <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
      </g>
      <g>
        <path
          d="M8.974 6.619C9.873 6.043 10.46 5.667 10.98 5.951C11.5 6.236 11.5 6.933 11.5 8L11.5 8C11.5 9.067 11.5 9.764 10.98 10.049C10.46 10.333 9.873 9.957 8.974 9.381L8.974 9.381C8.208 8.89 7.673 8.547 7.673 8C7.673 7.453 8.208 7.11 8.974 6.619Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M4.5 5.75C4.5 5.336 4.836 5 5.25 5L5.25 5C5.664 5 6 5.336 6 5.75L6 10.25C6 10.664 5.664 11 5.25 11L5.25 11C4.836 11 4.5 10.664 4.5 10.25Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const SkipForward = icon(
  'skip-forward',
  <>
    <g>
      <g>
        <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
      </g>
      <g>
        <path
          d="M4.5 8C4.5 6.933 4.5 6.236 5.02 5.951C5.54 5.667 6.127 6.043 7.026 6.619L7.026 6.619C7.792 7.11 8.327 7.453 8.327 8C8.327 8.547 7.792 8.89 7.026 9.381L7.026 9.381C6.127 9.957 5.54 10.333 5.02 10.049C4.5 9.764 4.5 9.067 4.5 8Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M10 5.75C10 5.336 10.336 5 10.75 5L10.75 5C11.164 5 11.5 5.336 11.5 5.75L11.5 10.25C11.5 10.664 11.164 11 10.75 11L10.75 11C10.336 11 10 10.664 10 10.25Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const Sun = icon(
  'sun',
  <>
    <g>
      <g>
        <path opacity="0.4" d="M3.75 8A4.25 4.25 0 1 1 12.25 8A4.25 4.25 0 1 1 3.75 8Z" fill="currentColor" />
      </g>
      <g>
        <path
          d="M13.25 8A0.875 0.875 0 1 1 15 8A0.875 0.875 0 1 1 13.25 8ZM7.125 14.125A0.875 0.875 0 1 1 8.875 14.125A0.875 0.875 0 1 1 7.125 14.125ZM1 8A0.875 0.875 0 1 1 2.75 8A0.875 0.875 0 1 1 1 8ZM7.125 1.875A0.875 0.875 0 1 1 8.875 1.875A0.875 0.875 0 1 1 7.125 1.875Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M11.456 12.331A0.875 0.875 0 1 1 13.206 12.331A0.875 0.875 0 1 1 11.456 12.331ZM2.794 12.331A0.875 0.875 0 1 1 4.544 12.331A0.875 0.875 0 1 1 2.794 12.331ZM2.794 3.669A0.875 0.875 0 1 1 4.544 3.669A0.875 0.875 0 1 1 2.794 3.669ZM11.456 3.669A0.875 0.875 0 1 1 13.206 3.669A0.875 0.875 0 1 1 11.456 3.669Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const CircleCheck = Check;
export const X = icon(
  'circle-x',
  <>
    <g>
      <g>
        <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
      </g>
      <g>
        <path
          d="M5.75 5.75L10.25 10.25"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g>
        <path
          d="M10.25 5.75L5.75 10.25"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  </>,
);
export const Download = icon('download', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-g1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M7.25 2.7C7.25 2.286 7.586 1.95 8 1.95L8 1.95C8.414 1.95 8.75 2.286 8.75 2.7L8.75 7.7C8.75 8.114 8.414 8.45 8 8.45L8 8.45C7.586 8.45 7.25 8.114 7.25 7.7ZM9.694 6.75C10.646 6.75 11.101 6.75 11.262 7.096C11.424 7.441 11.133 7.79 10.524 8.521L9.037 10.305C8.609 10.819 8.351 11.128 8 11.128C7.649 11.128 7.391 10.819 6.963 10.305L5.476 8.521C4.867 7.79 4.576 7.441 4.738 7.096C4.899 6.75 5.354 6.75 6.306 6.75Z"
            fill="#000"
            stroke="#000"
            strokeWidth="1.846"
            strokeLinejoin="round"
          />
        </g>
      </mask>
    </defs>
    <g transform="translate(8 8) scale(1.083) translate(-8 -8)">
      <g>
        <g mask={'url(#' + id + '-d-g1)'}>
          <g>
            <path
              opacity="0.4"
              d="M2 10.625C2 9.364 2 8.422 2.586 7.836C3.172 7.25 4.114 7.25 5.375 7.25L10.625 7.25C11.886 7.25 12.828 7.25 13.414 7.836C14 8.422 14 9.364 14 10.625L14 10.625C14 11.886 14 12.828 13.414 13.414C12.828 14 11.886 14 10.625 14L5.375 14C4.114 14 3.172 14 2.586 13.414C2 12.828 2 11.886 2 10.625Z"
              fill="currentColor"
            />
          </g>
        </g>
        <g>
          <path
            d="M7.25 2.7C7.25 2.286 7.586 1.95 8 1.95L8 1.95C8.414 1.95 8.75 2.286 8.75 2.7L8.75 7.7C8.75 8.114 8.414 8.45 8 8.45L8 8.45C7.586 8.45 7.25 8.114 7.25 7.7ZM9.694 6.75C10.646 6.75 11.101 6.75 11.262 7.096C11.424 7.441 11.133 7.79 10.524 8.521L9.037 10.305C8.609 10.819 8.351 11.128 8 11.128C7.649 11.128 7.391 10.819 6.963 10.305L5.476 8.521C4.867 7.79 4.576 7.441 4.738 7.096C4.899 6.75 5.354 6.75 6.306 6.75Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>
  </>
));
export const RotateCcw = icon(
  'rotate-ccw',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M2.131 9.247A6 6 0 1 0 3.832 3.684"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g>
        <path
          d="M4.826 4.46C5.538 5.017 5.887 5.289 5.811 5.654C5.735 6.019 5.307 6.13 4.432 6.357L2.766 6.788C2.063 6.971 1.651 7.077 1.359 6.85C1.067 6.622 1.071 6.196 1.078 5.469L1.093 3.749C1.101 2.845 1.105 2.403 1.441 2.241C1.777 2.079 2.126 2.351 2.838 2.908Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
