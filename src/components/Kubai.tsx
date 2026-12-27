// Kubai Icons 0.35.2. Native two-tone mono paths, plus layered thumbs.
// See KUBAI-LICENSE and KUBAI-THIRD-PARTY-NOTICES.txt.
import { useId, type SVGProps, type ReactNode } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number | string };
function icon(name: string, paths: ReactNode | ((id: string) => ReactNode), viewBox = '0 0 16 16') {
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
export const Activity = icon(
  'activity',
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
          <path
            d="M4.75 8H6L7 5.25L9 10.75L10 8H11.25"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.385"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>
  </>,
);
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
export const ChevronDown = icon(
  'circle-chevron-down',
  <>
    <g>
      <g>
        <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
      </g>
      <g>
        <path
          d="M5 6.5L8 9.5L11 6.5"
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
export const ChevronLeft = icon(
  'circle-chevron-right',
  <>
    <g transform="rotate(180 8 8)">
      <g>
        <g>
          <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
        </g>
        <g>
          <path
            d="M6.5 5L9.5 8L6.5 11"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>
  </>,
);
export const ChevronRight = icon(
  'circle-chevron-right',
  <>
    <g>
      <g>
        <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
      </g>
      <g>
        <path
          d="M6.5 5L9.5 8L6.5 11"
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
export const Circle = icon(
  'circle-dot',
  <>
    <g>
      <g>
        <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
      </g>
      <g>
        <path d="M5 8A3 3 0 1 1 11 8A3 3 0 1 1 5 8Z" fill="currentColor" />
      </g>
    </g>
  </>,
);
export const Clock3 = icon(
  'clock',
  <>
    <g>
      <g>
        <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
      </g>
      <g>
        <path
          d="M8 4.75V8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g>
        <path
          d="M8 8H10.5"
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
export const Copy = icon('copy', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-g1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M2 8.6C2 7.114 2 6.172 2.586 5.586C3.172 5 4.114 5 5.6 5L6.9 5C8.386 5 9.328 5 9.914 5.586C10.5 6.172 10.5 7.114 10.5 8.6L10.5 11.4C10.5 12.886 10.5 13.828 9.914 14.414C9.328 15 8.386 15 6.9 15L5.6 15C4.114 15 3.172 15 2.586 14.414C2 13.828 2 12.886 2 11.4Z"
            fill="#000"
            stroke="#000"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      </mask>
      <mask id={id + '-d-o1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M2 8.6C2 7.114 2 6.172 2.586 5.586C3.172 5 4.114 5 5.6 5L6.9 5C8.386 5 9.328 5 9.914 5.586C10.5 6.172 10.5 7.114 10.5 8.6L10.5 11.4C10.5 12.886 10.5 13.828 9.914 14.414C9.328 15 8.386 15 6.9 15L5.6 15C4.114 15 3.172 15 2.586 14.414C2 13.828 2 12.886 2 11.4Z"
          fill="#000"
        />
      </mask>
    </defs>
    <g>
      <g mask={'url(#' + id + '-d-o1)'}>
        <g mask={'url(#' + id + '-d-g1)'}>
          <g>
            <path
              d="M5.5 4.6C5.5 3.114 5.5 2.172 6.086 1.586C6.672 1 7.614 1 9.1 1L10.4 1C11.886 1 12.828 1 13.414 1.586C14 2.172 14 3.114 14 4.6L14 7.4C14 8.886 14 9.828 13.414 10.414C12.828 11 11.886 11 10.4 11L9.1 11C7.614 11 6.672 11 6.086 10.414C5.5 9.828 5.5 8.886 5.5 7.4Z"
              fill="currentColor"
            />
          </g>
        </g>
      </g>
      <g>
        <path
          opacity="0.4"
          d="M2 8.6C2 7.114 2 6.172 2.586 5.586C3.172 5 4.114 5 5.6 5L6.9 5C8.386 5 9.328 5 9.914 5.586C10.5 6.172 10.5 7.114 10.5 8.6L10.5 11.4C10.5 12.886 10.5 13.828 9.914 14.414C9.328 15 8.386 15 6.9 15L5.6 15C4.114 15 3.172 15 2.586 14.414C2 13.828 2 12.886 2 11.4Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>
));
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
export const GalleryVerticalEnd = icon(
  'gallery-view',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M1 7.4C1 5.171 1 3.757 1.879 2.879C2.757 2 4.171 2 6.4 2L9.6 2C11.829 2 13.243 2 14.121 2.879C15 3.757 15 5.171 15 7.4L15 7.7C15 8.443 15 8.914 14.707 9.207C14.414 9.5 13.943 9.5 13.2 9.5L2.8 9.5C2.057 9.5 1.586 9.5 1.293 9.207C1 8.914 1 8.443 1 7.7Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M1 11.9C1 11.557 1 11.086 1.293 10.793C1.586 10.5 2.057 10.5 2.4 10.5L3.25 10.5C3.943 10.5 4.414 10.5 4.707 10.793C5 11.086 5 11.557 5 12.25L5 12.4C5 12.943 5 13.414 4.707 13.707C4.414 14 3.943 14 3.4 14L3.1 14C2.586 14 1.879 14 1.439 13.561C1 13.121 1 12.415 1 11.9Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M6 12.25C6 11.557 6 11.086 6.293 10.793C6.586 10.5 7.057 10.5 7.75 10.5L8.25 10.5C8.943 10.5 9.414 10.5 9.707 10.793C10 11.086 10 11.557 10 12.25L10 12.25C10 12.943 10 13.414 9.707 13.707C9.414 14 8.943 14 8.25 14L7.75 14C7.057 14 6.586 14 6.293 13.707C6 13.414 6 12.943 6 12.25Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M11 12.25C11 11.557 11 11.086 11.293 10.793C11.586 10.5 12.057 10.5 12.75 10.5L13.6 10.5C13.943 10.5 14.414 10.5 14.707 10.793C15 11.086 15 11.557 15 11.9L15 11.9C15 12.415 15 13.121 14.561 13.561C14.121 14 13.415 14 12.9 14L12.6 14C12.057 14 11.586 14 11.293 13.707C11 13.414 11 12.943 11 12.4Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const Gamepad2 = icon(
  'gamepad',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M5 2.5H11A4 4 0 0 1 14.109 9.018A3 3 0 1 1 8.5 10.5H7.5A3 3 0 1 1 1.891 9.018A4 4 0 0 1 5 2.5Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M3.125 6.5C3.125 6.155 3.405 5.875 3.75 5.875L6.25 5.875C6.595 5.875 6.875 6.155 6.875 6.5L6.875 6.5C6.875 6.845 6.595 7.125 6.25 7.125L3.75 7.125C3.405 7.125 3.125 6.845 3.125 6.5ZM4.375 5.25C4.375 4.905 4.655 4.625 5 4.625L5 4.625C5.345 4.625 5.625 4.905 5.625 5.25L5.625 7.75C5.625 8.095 5.345 8.375 5 8.375L5 8.375C4.655 8.375 4.375 8.095 4.375 7.75Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path d="M9.125 7.375A1 1 0 1 1 11.125 7.375A1 1 0 1 1 9.125 7.375Z" fill="currentColor" />
      </g>
      <g>
        <path d="M10.875 5.625A1 1 0 1 1 12.875 5.625A1 1 0 1 1 10.875 5.625Z" fill="currentColor" />
      </g>
    </g>
  </>,
);
export const Ghost = icon(
  'ghost',
  <>
    <g transform="translate(8 8) scale(1.083) translate(-8 -8)">
      <g>
        <g>
          <path
            opacity="0.4"
            d="M2 8C2 4.686 4.686 2 8 2L8 2C11.314 2 14 4.686 14 8L14 12L2 12ZM2 12A2 2 0 1 1 6 12A2 2 0 1 1 2 12ZM6 12A2 2 0 1 1 10 12A2 2 0 1 1 6 12ZM10 12A2 2 0 1 1 14 12A2 2 0 1 1 10 12Z"
            fill="currentColor"
          />
        </g>
        <g>
          <path
            d="M5.875 6.125C5.875 5.78 6.155 5.5 6.5 5.5L6.5 5.5C6.845 5.5 7.125 5.78 7.125 6.125L7.125 7.375C7.125 7.72 6.845 8 6.5 8L6.5 8C6.155 8 5.875 7.72 5.875 7.375ZM8.875 6.125C8.875 5.78 9.155 5.5 9.5 5.5L9.5 5.5C9.845 5.5 10.125 5.78 10.125 6.125L10.125 7.375C10.125 7.72 9.845 8 9.5 8L9.5 8C9.155 8 8.875 7.72 8.875 7.375Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>
  </>,
);
export const GitBranch = icon('git-branch', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-o1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M3.5 12.5H6A6.5 6.5 0 0 0 12.5 6V3.5"
          fill="none"
          stroke="#000"
          strokeWidth="1.846"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <mask id={id + '-d-g2'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M2 3.5A1.5 1.5 0 1 1 5 3.5A1.5 1.5 0 1 1 2 3.5ZM2 12.5A1.5 1.5 0 1 1 5 12.5A1.5 1.5 0 1 1 2 12.5Z"
            fill="#000"
            stroke="#000"
            strokeWidth="1.846"
            strokeLinejoin="round"
          />
        </g>
      </mask>
      <mask id={id + '-d-g3'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M11 3.5A1.5 1.5 0 1 1 14 3.5A1.5 1.5 0 1 1 11 3.5Z"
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
        <g mask={'url(#' + id + '-d-g3)'}>
          <g mask={'url(#' + id + '-d-g2)'}>
            <g mask={'url(#' + id + '-d-o1)'}>
              <g>
                <path
                  opacity="0.4"
                  d="M3.5 3.5V12.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.846"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          </g>
        </g>
        <g mask={'url(#' + id + '-d-g3)'}>
          <g mask={'url(#' + id + '-d-g2)'}>
            <g>
              <path
                opacity="0.4"
                d="M3.5 12.5H6A6.5 6.5 0 0 0 12.5 6V3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.846"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>
        <g mask={'url(#' + id + '-d-g3)'}>
          <g>
            <path
              d="M2 3.5A1.5 1.5 0 1 1 5 3.5A1.5 1.5 0 1 1 2 3.5ZM2 12.5A1.5 1.5 0 1 1 5 12.5A1.5 1.5 0 1 1 2 12.5Z"
              fill="currentColor"
            />
          </g>
        </g>
        <g>
          <path d="M11 3.5A1.5 1.5 0 1 1 14 3.5A1.5 1.5 0 1 1 11 3.5Z" fill="currentColor" />
        </g>
      </g>
    </g>
  </>
));
export const Globe = icon('globe', (id: string) => (
  <>
    <defs>
      <clipPath id={id + '-d-c1'} clipPathUnits="userSpaceOnUse">
        <path d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" />
      </clipPath>
      <clipPath id={id + '-d-c2'} clipPathUnits="userSpaceOnUse">
        <path d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" />
      </clipPath>
    </defs>
    <g>
      <g>
        <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
      </g>
      <g>
        <g clipPath={'url(#' + id + '-d-c1)'}>
          <path
            d="M8 1.625A3 6.375 0 0 1 8 14.375A3 6.375 0 0 1 8 1.625Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
      <g>
        <g clipPath={'url(#' + id + '-d-c2)'}>
          <path
            d="M1.625 8H14.375"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>
  </>
));
export const Grid2X2 = GalleryVerticalEnd;
export const HeartPulse = icon(
  'heart-pulse',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M8 3.354A4 4 0 0 1 14.695 7.531A12 12 0 0 1 8.511 13.891A1.25 1.25 0 0 1 7.489 13.891A12 12 0 0 1 1.305 7.531A4 4 0 0 1 8 3.354Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M3.75 8.25H5.5L6.75 5.75L8.75 10.25L10 8.25H12.25"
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
export const Images = icon('images', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-g1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M1 9.1C1 7.614 1 6.672 1.586 6.086C2.172 5.5 3.114 5.5 4.6 5.5L7.4 5.5C8.886 5.5 9.828 5.5 10.414 6.086C11 6.672 11 7.614 11 9.1L11 10.4C11 11.886 11 12.828 10.414 13.414C9.828 14 8.886 14 7.4 14L4.6 14C3.114 14 2.172 14 1.586 13.414C1 12.828 1 11.886 1 10.4Z"
            fill="#000"
            stroke="#000"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      </mask>
      <mask id={id + '-d-o1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M1 9.1C1 7.614 1 6.672 1.586 6.086C2.172 5.5 3.114 5.5 4.6 5.5L7.4 5.5C8.886 5.5 9.828 5.5 10.414 6.086C11 6.672 11 7.614 11 9.1L11 10.4C11 11.886 11 12.828 10.414 13.414C9.828 14 8.886 14 7.4 14L4.6 14C3.114 14 2.172 14 1.586 13.414C1 12.828 1 11.886 1 10.4Z"
          fill="#000"
        />
      </mask>
      <clipPath id={id + '-d-c2'} clipPathUnits="userSpaceOnUse">
        <path d="M1 9.1C1 7.614 1 6.672 1.586 6.086C2.172 5.5 3.114 5.5 4.6 5.5L7.4 5.5C8.886 5.5 9.828 5.5 10.414 6.086C11 6.672 11 7.614 11 9.1L11 10.4C11 11.886 11 12.828 10.414 13.414C9.828 14 8.886 14 7.4 14L4.6 14C3.114 14 2.172 14 1.586 13.414C1 12.828 1 11.886 1 10.4Z" />
      </clipPath>
    </defs>
    <g>
      <g mask={'url(#' + id + '-d-o1)'}>
        <g mask={'url(#' + id + '-d-g1)'}>
          <g>
            <path
              d="M5.5 5.6C5.5 4.114 5.5 3.172 6.086 2.586C6.672 2 7.614 2 9.1 2L11.4 2C12.886 2 13.828 2 14.414 2.586C15 3.172 15 4.114 15 5.6L15 6.4C15 7.886 15 8.828 14.414 9.414C13.828 10 12.886 10 11.4 10L9.1 10C7.614 10 6.672 10 6.086 9.414C5.5 8.828 5.5 7.886 5.5 6.4Z"
              fill="currentColor"
            />
          </g>
        </g>
      </g>
      <g>
        <path
          opacity="0.4"
          d="M1 9.1C1 7.614 1 6.672 1.586 6.086C2.172 5.5 3.114 5.5 4.6 5.5L7.4 5.5C8.886 5.5 9.828 5.5 10.414 6.086C11 6.672 11 7.614 11 9.1L11 10.4C11 11.886 11 12.828 10.414 13.414C9.828 14 8.886 14 7.4 14L4.6 14C3.114 14 2.172 14 1.586 13.414C1 12.828 1 11.886 1 10.4Z"
          fill="currentColor"
        />
      </g>
      <g>
        <g clipPath={'url(#' + id + '-d-c2)'}>
          <path d="M-1 17.5A5.5 5.5 0 1 1 10 17.5A5.5 5.5 0 1 1 -1 17.5Z" fill="currentColor" />
        </g>
      </g>
      <g>
        <path d="M6.5 8.875A1.125 1.125 0 1 1 8.75 8.875A1.125 1.125 0 1 1 6.5 8.875Z" fill="currentColor" />
      </g>
    </g>
  </>
));
export const IoLocationSharp = icon(
  'map-pin',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M8.7 14.714A1 1 0 0 1 7.3 14.714L3.801 11.286A6 6 0 1 1 12.199 11.286Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path d="M5.75 7A2.25 2.25 0 1 1 10.25 7A2.25 2.25 0 1 1 5.75 7Z" fill="currentColor" />
      </g>
    </g>
  </>,
);
export const Laptop = icon(
  'laptop',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M2 6.1C2 4.614 2 3.672 2.586 3.086C3.172 2.5 4.114 2.5 5.6 2.5L10.4 2.5C11.886 2.5 12.828 2.5 13.414 3.086C14 3.672 14 4.614 14 6.1L14 8.7C14 9.443 14 9.914 13.707 10.207C13.414 10.5 12.943 10.5 12.2 10.5L3.8 10.5C3.057 10.5 2.586 10.5 2.293 10.207C2 9.914 2 9.443 2 8.7Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M1 12.5C1 12.293 1 11.939 1.22 11.72C1.439 11.5 1.793 11.5 2 11.5L14 11.5C14.207 11.5 14.561 11.5 14.78 11.72C15 11.939 15 12.293 15 12.5L15 12.5C15 12.707 15 13.061 14.78 13.28C14.561 13.5 14.207 13.5 14 13.5L2 13.5C1.793 13.5 1.439 13.5 1.22 13.28C1 13.061 1 12.707 1 12.5Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const Link = icon(
  'link',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M5.75 5H5a3 3 0 0 0 0 6H5.75M10.25 5H11a3 3 0 0 1 0 6H10.25"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g>
        <path
          d="M4 8C4 7.448 4.448 7 5 7L11 7C11.552 7 12 7.448 12 8L12 8C12 8.552 11.552 9 11 9L5 9C4.448 9 4 8.552 4 8Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const Link2 = Link;
export const List = icon('list', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-o1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M4.5 3.25C4.5 2.56 5.06 2 5.75 2L13.75 2C14.44 2 15 2.56 15 3.25L15 3.25C15 3.94 14.44 4.5 13.75 4.5L5.75 4.5C5.06 4.5 4.5 3.94 4.5 3.25Z"
          fill="#000"
        />
      </mask>
      <mask id={id + '-d-o2'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M4.5 8C4.5 7.31 5.06 6.75 5.75 6.75L13.75 6.75C14.44 6.75 15 7.31 15 8L15 8C15 8.69 14.44 9.25 13.75 9.25L5.75 9.25C5.06 9.25 4.5 8.69 4.5 8Z"
          fill="#000"
        />
      </mask>
      <mask id={id + '-d-o3'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M4.5 12.75C4.5 12.06 5.06 11.5 5.75 11.5L13.75 11.5C14.44 11.5 15 12.06 15 12.75L15 12.75C15 13.44 14.44 14 13.75 14L5.75 14C5.06 14 4.5 13.44 4.5 12.75Z"
          fill="#000"
        />
      </mask>
    </defs>
    <g>
      <g mask={'url(#' + id + '-d-o3)'}>
        <g mask={'url(#' + id + '-d-o2)'}>
          <g mask={'url(#' + id + '-d-o1)'}>
            <g>
              <path
                d="M1 3.25A1.25 1.25 0 1 1 3.5 3.25A1.25 1.25 0 1 1 1 3.25ZM1 8A1.25 1.25 0 1 1 3.5 8A1.25 1.25 0 1 1 1 8ZM1 12.75A1.25 1.25 0 1 1 3.5 12.75A1.25 1.25 0 1 1 1 12.75Z"
                fill="currentColor"
              />
            </g>
          </g>
        </g>
      </g>
      <g mask={'url(#' + id + '-d-o3)'}>
        <g mask={'url(#' + id + '-d-o2)'}>
          <g>
            <path
              opacity="0.4"
              d="M4.5 3.25C4.5 2.56 5.06 2 5.75 2L13.75 2C14.44 2 15 2.56 15 3.25L15 3.25C15 3.94 14.44 4.5 13.75 4.5L5.75 4.5C5.06 4.5 4.5 3.94 4.5 3.25Z"
              fill="currentColor"
            />
          </g>
        </g>
      </g>
      <g mask={'url(#' + id + '-d-o3)'}>
        <g>
          <path
            opacity="0.4"
            d="M4.5 8C4.5 7.31 5.06 6.75 5.75 6.75L13.75 6.75C14.44 6.75 15 7.31 15 8L15 8C15 8.69 14.44 9.25 13.75 9.25L5.75 9.25C5.06 9.25 4.5 8.69 4.5 8Z"
            fill="currentColor"
          />
        </g>
      </g>
      <g>
        <path
          opacity="0.4"
          d="M4.5 12.75C4.5 12.06 5.06 11.5 5.75 11.5L13.75 11.5C14.44 11.5 15 12.06 15 12.75L15 12.75C15 13.44 14.44 14 13.75 14L5.75 14C5.06 14 4.5 13.44 4.5 12.75Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>
));
export const LogOut = icon('log-out', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-g1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M4.85 8C4.85 7.586 5.186 7.25 5.6 7.25L10.6 7.25C11.014 7.25 11.35 7.586 11.35 8L11.35 8C11.35 8.414 11.014 8.75 10.6 8.75L5.6 8.75C5.186 8.75 4.85 8.414 4.85 8ZM9.75 6.337C9.75 5.373 9.75 4.915 10.098 4.754C10.447 4.593 10.795 4.89 11.53 5.515L13.242 6.972C13.741 7.396 14.043 7.653 14.043 8C14.043 8.347 13.741 8.604 13.242 9.028L11.53 10.485C10.795 11.11 10.447 11.407 10.098 11.246C9.75 11.085 9.75 10.627 9.75 9.663Z"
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
              d="M2 5.375C2 4.114 2 3.172 2.586 2.586C3.172 2 4.114 2 5.375 2L5.375 2C6.636 2 7.578 2 8.164 2.586C8.75 3.172 8.75 4.114 8.75 5.375L8.75 10.625C8.75 11.886 8.75 12.828 8.164 13.414C7.578 14 6.636 14 5.375 14L5.375 14C4.114 14 3.172 14 2.586 13.414C2 12.828 2 11.886 2 10.625Z"
              fill="currentColor"
            />
          </g>
        </g>
        <g>
          <path
            d="M4.85 8C4.85 7.586 5.186 7.25 5.6 7.25L10.6 7.25C11.014 7.25 11.35 7.586 11.35 8L11.35 8C11.35 8.414 11.014 8.75 10.6 8.75L5.6 8.75C5.186 8.75 4.85 8.414 4.85 8ZM9.75 6.337C9.75 5.373 9.75 4.915 10.098 4.754C10.447 4.593 10.795 4.89 11.53 5.515L13.242 6.972C13.741 7.396 14.043 7.653 14.043 8C14.043 8.347 13.741 8.604 13.242 9.028L11.53 10.485C10.795 11.11 10.447 11.407 10.098 11.246C9.75 11.085 9.75 10.627 9.75 9.663Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>
  </>
));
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
export const Maximize2 = icon(
  'expand',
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
          <path
            d="M8 8L11 5M8.25 4.75H11.25V7.75"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.154"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <g>
          <path
            d="M8 8L5 11M4.75 8.25V11.25H7.75"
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
export const Menu = icon('menu', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-o2'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path d="M2 12.5H14" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </mask>
    </defs>
    <g>
      <g mask={'url(#' + id + '-d-o2)'}>
        <g>
          <path
            opacity="0.4"
            d="M2 3.5H14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
      <g mask={'url(#' + id + '-d-o2)'}>
        <g>
          <path
            d="M2 8H14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
      <g>
        <path
          opacity="0.4"
          d="M2 12.5H14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  </>
));
export const MessageCircle = icon(
  'message-circle',
  <>
    <g>
      <g>
        <path opacity="0.4" d="M1 8A7 7 0 1 1 8 15H1Z" fill="currentColor" />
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
export const MonitorPlay = icon(
  'monitor-play',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M1 5.6C1 4.114 1 3.172 1.586 2.586C2.172 2 3.114 2 4.6 2L11.4 2C12.886 2 13.828 2 14.414 2.586C15 3.172 15 4.114 15 5.6L15 6.9C15 8.386 15 9.328 14.414 9.914C13.828 10.5 12.886 10.5 11.4 10.5L4.6 10.5C3.114 10.5 2.172 10.5 1.586 9.914C1 9.328 1 8.386 1 6.9Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M4.5 13.25C4.5 13.028 4.5 12.793 4.646 12.646C4.793 12.5 5.029 12.5 5.25 12.5L7 12.5L7 11.5L9 11.5L9 12.5L10.75 12.5C10.972 12.5 11.207 12.5 11.354 12.646C11.5 12.793 11.5 13.028 11.5 13.25L11.5 13.25C11.5 13.472 11.5 13.707 11.354 13.854C11.207 14 10.972 14 10.75 14L5.25 14C5.029 14 4.793 14 4.646 13.854C4.5 13.707 4.5 13.472 4.5 13.25Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M6.55 5.854C6.55 4.831 6.55 4.307 6.941 4.094C7.333 3.881 7.773 4.165 8.633 4.72L9.245 5.116C9.969 5.584 10.368 5.842 10.368 6.25C10.368 6.658 9.969 6.916 9.245 7.384L8.633 7.78C7.773 8.335 7.333 8.619 6.941 8.406C6.55 8.193 6.55 7.669 6.55 6.646Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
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
export const Music = icon('music', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-g1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M2 11.5A2.5 2.5 0 1 1 7 11.5A2.5 2.5 0 1 1 2 11.5ZM9 11.5A2.5 2.5 0 1 1 14 11.5A2.5 2.5 0 1 1 9 11.5Z"
            fill="#000"
            stroke="#000"
            strokeWidth="1.846"
            strokeLinejoin="round"
          />
        </g>
      </mask>
      <mask id={id + '-d-o1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M2 11.5A2.5 2.5 0 1 1 7 11.5A2.5 2.5 0 1 1 2 11.5ZM9 11.5A2.5 2.5 0 1 1 14 11.5A2.5 2.5 0 1 1 9 11.5Z"
          fill="#000"
        />
      </mask>
    </defs>
    <g transform="translate(8 8) scale(1.083) translate(-8 -8)">
      <g>
        <g mask={'url(#' + id + '-d-o1)'}>
          <g mask={'url(#' + id + '-d-g1)'}>
            <g>
              <path
                d="M5.5 3.8C5.5 3.057 5.5 2.586 5.793 2.293C6.086 2 6.557 2 7.3 2L12.2 2C12.943 2 13.414 2 13.707 2.293C14 2.586 14 3.057 14 3.8L14 11L12.5 11L12.5 4.5L7 4.5L7 11L5.5 11Z"
                fill="currentColor"
              />
            </g>
          </g>
        </g>
        <g>
          <path
            opacity="0.4"
            d="M2 11.5A2.5 2.5 0 1 1 7 11.5A2.5 2.5 0 1 1 2 11.5ZM9 11.5A2.5 2.5 0 1 1 14 11.5A2.5 2.5 0 1 1 9 11.5Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>
  </>
));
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
export const Settings = icon(
  'settings',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M2.75 8A5.25 5.25 0 1 1 13.25 8A5.25 5.25 0 1 1 2.75 8ZM12.2 8C12.2 7.493 12.2 7.139 12.42 6.92C12.639 6.7 12.993 6.7 13.5 6.7L13.7 6.7C14.207 6.7 14.561 6.7 14.78 6.92C15 7.139 15 7.493 15 8L15 8C15 8.507 15 8.861 14.78 9.08C14.561 9.3 14.207 9.3 13.7 9.3L13.5 9.3C12.993 9.3 12.639 9.3 12.42 9.08C12.2 8.861 12.2 8.507 12.2 8ZM10.97 10.97C11.329 10.611 11.578 10.361 11.889 10.361C12.2 10.361 12.45 10.611 12.808 10.97L12.95 11.111C13.308 11.47 13.558 11.72 13.558 12.031C13.558 12.341 13.308 12.591 12.95 12.95L12.95 12.95C12.591 13.308 12.341 13.558 12.031 13.558C11.72 13.558 11.47 13.308 11.111 12.95L10.97 12.808C10.611 12.45 10.361 12.2 10.361 11.889C10.361 11.578 10.611 11.329 10.97 10.97ZM8 12.2C8.507 12.2 8.861 12.2 9.08 12.42C9.3 12.639 9.3 12.993 9.3 13.5L9.3 13.7C9.3 14.207 9.3 14.561 9.08 14.78C8.861 15 8.507 15 8 15L8 15C7.493 15 7.139 15 6.92 14.78C6.7 14.561 6.7 14.207 6.7 13.7L6.7 13.5C6.7 12.993 6.7 12.639 6.92 12.42C7.139 12.2 7.493 12.2 8 12.2ZM5.03 10.97C5.389 11.329 5.639 11.578 5.639 11.889C5.639 12.2 5.389 12.45 5.03 12.808L4.889 12.95C4.53 13.308 4.28 13.558 3.969 13.558C3.659 13.558 3.409 13.308 3.05 12.95L3.05 12.95C2.692 12.591 2.442 12.341 2.442 12.031C2.442 11.72 2.692 11.47 3.05 11.111L3.192 10.97C3.55 10.611 3.8 10.361 4.111 10.361C4.422 10.361 4.671 10.611 5.03 10.97ZM3.8 8C3.8 8.507 3.8 8.861 3.58 9.08C3.361 9.3 3.007 9.3 2.5 9.3L2.3 9.3C1.793 9.3 1.439 9.3 1.22 9.08C1 8.861 1 8.507 1 8L1 8C1 7.493 1 7.139 1.22 6.92C1.439 6.7 1.793 6.7 2.3 6.7L2.5 6.7C3.007 6.7 3.361 6.7 3.58 6.92C3.8 7.139 3.8 7.493 3.8 8ZM5.03 5.03C4.671 5.389 4.422 5.639 4.111 5.639C3.8 5.639 3.55 5.389 3.192 5.03L3.05 4.889C2.692 4.53 2.442 4.28 2.442 3.969C2.442 3.659 2.692 3.409 3.05 3.05L3.05 3.05C3.409 2.692 3.659 2.442 3.969 2.442C4.28 2.442 4.53 2.692 4.889 3.05L5.03 3.192C5.389 3.55 5.639 3.8 5.639 4.111C5.639 4.422 5.389 4.671 5.03 5.03ZM8 3.8C7.493 3.8 7.139 3.8 6.92 3.58C6.7 3.361 6.7 3.007 6.7 2.5L6.7 2.3C6.7 1.793 6.7 1.439 6.92 1.22C7.139 1 7.493 1 8 1L8 1C8.507 1 8.861 1 9.08 1.22C9.3 1.439 9.3 1.793 9.3 2.3L9.3 2.5C9.3 3.007 9.3 3.361 9.08 3.58C8.861 3.8 8.507 3.8 8 3.8ZM10.97 5.03C10.611 4.671 10.361 4.422 10.361 4.111C10.361 3.8 10.611 3.55 10.97 3.192L11.111 3.05C11.47 2.692 11.72 2.442 12.031 2.442C12.341 2.442 12.591 2.692 12.95 3.05L12.95 3.05C13.308 3.409 13.558 3.659 13.558 3.969C13.558 4.28 13.308 4.53 12.95 4.889L12.808 5.03C12.45 5.389 12.2 5.639 11.889 5.639C11.578 5.639 11.329 5.389 10.97 5.03Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path d="M5.75 8A2.25 2.25 0 1 1 10.25 8A2.25 2.25 0 1 1 5.75 8Z" fill="currentColor" />
      </g>
    </g>
  </>,
);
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
export const Sparkles = icon(
  'sparkles',
  <>
    <g transform="translate(8 8) scale(1.083) translate(-8 -8)">
      <g>
        <g>
          <path
            opacity="0.4"
            d="M6.041 5.101A0.75 0.75 0 0 1 7.519 5.101A2.917 2.917 0 0 0 10.899 8.481A0.75 0.75 0 0 1 10.899 9.959A2.917 2.917 0 0 0 7.519 13.339A0.75 0.75 0 0 1 6.041 13.339A2.917 2.917 0 0 0 2.661 9.959A0.75 0.75 0 0 1 2.661 8.481A2.917 2.917 0 0 0 6.041 5.101Z"
            fill="currentColor"
          />
        </g>
        <g>
          <path
            d="M11.25 2.483A0.5 0.5 0 0 1 12.25 2.483A1.313 1.313 0 0 0 13.517 3.75A0.5 0.5 0 0 1 13.517 4.75A1.313 1.313 0 0 0 12.25 6.017A0.5 0.5 0 0 1 11.25 6.017A1.313 1.313 0 0 0 9.983 4.75A0.5 0.5 0 0 1 9.983 3.75A1.313 1.313 0 0 0 11.25 2.483Z"
            fill="currentColor"
          />
        </g>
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
export const Sunset = icon('sunset', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-g2'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M2 13C2 12.448 2.448 12 3 12L13 12C13.552 12 14 12.448 14 13L14 13C14 13.552 13.552 14 13 14L3 14C2.448 14 2 13.552 2 13Z"
            fill="#000"
            stroke="#000"
            strokeWidth="1.846"
            strokeLinejoin="round"
          />
        </g>
      </mask>
      <mask id={id + '-d-o2'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M2 13C2 12.448 2.448 12 3 12L13 12C13.552 12 14 12.448 14 13L14 13C14 13.552 13.552 14 13 14L3 14C2.448 14 2 13.552 2 13Z"
          fill="#000"
        />
      </mask>
    </defs>
    <g transform="translate(8 8) scale(1.083) translate(-8 -8)">
      <g>
        <g mask={'url(#' + id + '-d-o2)'}>
          <g mask={'url(#' + id + '-d-g2)'}>
            <g>
              <path opacity="0.4" d="M4.75 11A3.25 3.25 0 0 1 11.25 11Z" fill="currentColor" />
            </g>
          </g>
        </g>
        <g mask={'url(#' + id + '-d-o2)'}>
          <g mask={'url(#' + id + '-d-g2)'}>
            <g>
              <path
                d="M3.501 7.376A0.875 0.875 0 1 1 5.251 7.376A0.875 0.875 0 1 1 3.501 7.376ZM10.749 7.376A0.875 0.875 0 1 1 12.499 7.376A0.875 0.875 0 1 1 10.749 7.376Z"
                fill="currentColor"
              />
            </g>
          </g>
        </g>
        <g>
          <path
            opacity="0.4"
            d="M2 13C2 12.448 2.448 12 3 12L13 12C13.552 12 14 12.448 14 13L14 13C14 13.552 13.552 14 13 14L3 14C2.448 14 2 13.552 2 13Z"
            fill="currentColor"
          />
        </g>
        <g>
          <path
            d="M8 2.75V6M6 4L8 6L10 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.385"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>
  </>
));
export const Tv2 = icon(
  'tv',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M1 6.5C1 4.643 1 3.464 1.732 2.732C2.464 2 3.643 2 5.5 2L10.5 2C12.357 2 13.536 2 14.268 2.732C15 3.464 15 4.643 15 6.5L15 7C15 8.857 15 10.036 14.268 10.768C13.536 11.5 12.357 11.5 10.5 11.5L5.5 11.5C3.643 11.5 2.464 11.5 1.732 10.768C1 10.036 1 8.857 1 7Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M3 6.7C3 5.585 3 4.879 3.439 4.439C3.879 4 4.585 4 5.7 4L10.3 4C11.415 4 12.121 4 12.561 4.439C13 4.879 13 5.585 13 6.7L13 6.8C13 7.915 13 8.621 12.561 9.061C12.121 9.5 11.415 9.5 10.3 9.5L5.7 9.5C4.585 9.5 3.879 9.5 3.439 9.061C3 8.621 3 7.915 3 6.8Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M4 13.25C4 12.836 4.336 12.5 4.75 12.5L11.25 12.5C11.664 12.5 12 12.836 12 13.25L12 13.25C12 13.664 11.664 14 11.25 14L4.75 14C4.336 14 4 13.664 4 13.25Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const Volume1 = icon('volume-1', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-o2'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M10.466 4.654A5 5 0 0 1 10.466 11.346"
          fill="none"
          stroke="#000"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <mask id={id + '-d-o3'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M12.66 3.383A7.5 7.5 0 0 1 12.66 12.617"
          fill="none"
          stroke="#000"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
    </defs>
    <g>
      <g mask={'url(#' + id + '-d-o3)'}>
        <g mask={'url(#' + id + '-d-o2)'}>
          <g>
            <path
              opacity="0.4"
              d="M1 7.3C1 6.557 1 6.086 1.293 5.793C1.586 5.5 2.057 5.5 2.8 5.5L3.25 5.5L3.779 5.047C5.005 3.996 5.586 3.498 6.168 3.766C6.75 4.033 6.75 4.798 6.75 6.414L6.75 9.586C6.75 11.202 6.75 11.967 6.168 12.234C5.586 12.502 5.005 12.004 3.779 10.953L3.25 10.5L2.8 10.5C2.057 10.5 1.586 10.5 1.293 10.207C1 9.914 1 9.443 1 8.7Z"
              fill="currentColor"
            />
          </g>
        </g>
      </g>
      <g mask={'url(#' + id + '-d-o3)'}>
        <g mask={'url(#' + id + '-d-o2)'}>
          <g>
            <path
              d="M8.518 6.232A2.5 2.5 0 0 1 8.518 9.768"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </g>
      <g mask={'url(#' + id + '-d-o3)'}>
        <g>
          <path
            opacity="0.4"
            d="M10.466 4.654A5 5 0 0 1 10.466 11.346"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
      <g>
        <path
          opacity="0.4"
          d="M12.66 3.383A7.5 7.5 0 0 1 12.66 12.617"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  </>
));
export const Volume2 = icon(
  'volume',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M1 7.3C1 6.557 1 6.086 1.293 5.793C1.586 5.5 2.057 5.5 2.8 5.5L3.25 5.5L3.779 5.047C5.005 3.996 5.586 3.498 6.168 3.766C6.75 4.033 6.75 4.798 6.75 6.414L6.75 9.586C6.75 11.202 6.75 11.967 6.168 12.234C5.586 12.502 5.005 12.004 3.779 10.953L3.25 10.5L2.8 10.5C2.057 10.5 1.586 10.5 1.293 10.207C1 9.914 1 9.443 1 8.7Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M8.518 6.232A2.5 2.5 0 0 1 8.518 9.768"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g>
        <path
          d="M10.466 4.654A5 5 0 0 1 10.466 11.346"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g>
        <path
          d="M12.66 3.383A7.5 7.5 0 0 1 12.66 12.617"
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
export const VolumeX = icon(
  'volume-x',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M1 7.3C1 6.557 1 6.086 1.293 5.793C1.586 5.5 2.057 5.5 2.8 5.5L3.25 5.5L3.779 5.047C5.005 3.996 5.586 3.498 6.168 3.766C6.75 4.033 6.75 4.798 6.75 6.414L6.75 9.586C6.75 11.202 6.75 11.967 6.168 12.234C5.586 12.502 5.005 12.004 3.779 10.953L3.25 10.5L2.8 10.5C2.057 10.5 1.586 10.5 1.293 10.207C1 9.914 1 9.443 1 8.7Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M8.5 5.25L14 10.75"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g>
        <path
          d="M14 5.25L8.5 10.75"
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
export const WiCloudy = icon('cloud', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-g1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M1 11C1 9.619 2.119 8.5 3.5 8.5L10 8.5C11.381 8.5 12.5 9.619 12.5 11L12.5 11C12.5 12.381 11.381 13.5 10 13.5L3.5 13.5C2.119 13.5 1 12.381 1 11ZM2.75 8.5A3.5 3.5 0 1 1 9.75 8.5A3.5 3.5 0 1 1 2.75 8.5Z"
            fill="#000"
            stroke="#000"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      </mask>
      <mask id={id + '-d-o1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M1 11C1 9.619 2.119 8.5 3.5 8.5L10 8.5C11.381 8.5 12.5 9.619 12.5 11L12.5 11C12.5 12.381 11.381 13.5 10 13.5L3.5 13.5C2.119 13.5 1 12.381 1 11ZM2.75 8.5A3.5 3.5 0 1 1 9.75 8.5A3.5 3.5 0 1 1 2.75 8.5Z"
          fill="#000"
        />
      </mask>
    </defs>
    <g>
      <g mask={'url(#' + id + '-d-o1)'}>
        <g mask={'url(#' + id + '-d-g1)'}>
          <g>
            <path d="M7.75 6A3.5 3.5 0 1 1 14.75 6A3.5 3.5 0 1 1 7.75 6Z" fill="currentColor" />
          </g>
        </g>
      </g>
      <g>
        <path
          opacity="0.4"
          d="M1 11C1 9.619 2.119 8.5 3.5 8.5L10 8.5C11.381 8.5 12.5 9.619 12.5 11L12.5 11C12.5 12.381 11.381 13.5 10 13.5L3.5 13.5C2.119 13.5 1 12.381 1 11ZM2.75 8.5A3.5 3.5 0 1 1 9.75 8.5A3.5 3.5 0 1 1 2.75 8.5Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>
));
export const WiDaySunny = Sun;
export const WiDust = icon(
  'cloud-fog',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M1 6.5C1 5.119 2.119 4 3.5 4L12.5 4C13.881 4 15 5.119 15 6.5L15 6.5C15 7.881 13.881 9 12.5 9L3.5 9C2.119 9 1 7.881 1 6.5ZM5.5 5A3 3 0 1 1 11.5 5A3 3 0 1 1 5.5 5Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M1 10.75C1 10.336 1.336 10 1.75 10L10.75 10C11.164 10 11.5 10.336 11.5 10.75L11.5 10.75C11.5 11.164 11.164 11.5 10.75 11.5L1.75 11.5C1.336 11.5 1 11.164 1 10.75Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M4.5 13.25C4.5 12.836 4.836 12.5 5.25 12.5L14.25 12.5C14.664 12.5 15 12.836 15 13.25L15 13.25C15 13.664 14.664 14 14.25 14L5.25 14C4.836 14 4.5 13.664 4.5 13.25Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const WiHumidity = icon(
  'droplet',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M7.355 1.287A0.75 0.75 0 0 1 8.645 1.287L12.3 7.449A5 5 0 1 1 3.7 7.449Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M5.25 10A2.75 2.75 0 0 0 8 12.75"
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
export const WiRain = icon(
  'cloud-rain',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M1 7C1 5.619 2.119 4.5 3.5 4.5L12.5 4.5C13.881 4.5 15 5.619 15 7L15 7C15 8.381 13.881 9.5 12.5 9.5L3.5 9.5C2.119 9.5 1 8.381 1 7ZM5.5 5.5A3 3 0 1 1 11.5 5.5A3 3 0 1 1 5.5 5.5Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M3.875 11.125C3.875 10.78 4.155 10.5 4.5 10.5L4.5 10.5C4.845 10.5 5.125 10.78 5.125 11.125L5.125 12.875C5.125 13.22 4.845 13.5 4.5 13.5L4.5 13.5C4.155 13.5 3.875 13.22 3.875 12.875Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M7.375 11.125C7.375 10.78 7.655 10.5 8 10.5L8 10.5C8.345 10.5 8.625 10.78 8.625 11.125L8.625 12.875C8.625 13.22 8.345 13.5 8 13.5L8 13.5C7.655 13.5 7.375 13.22 7.375 12.875Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M10.875 11.125C10.875 10.78 11.155 10.5 11.5 10.5L11.5 10.5C11.845 10.5 12.125 10.78 12.125 11.125L12.125 12.875C12.125 13.22 11.845 13.5 11.5 13.5L11.5 13.5C11.155 13.5 10.875 13.22 10.875 12.875Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const WiSnow = icon(
  'cloud-snow',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M1 7C1 5.619 2.119 4.5 3.5 4.5L12.5 4.5C13.881 4.5 15 5.619 15 7L15 7C15 8.381 13.881 9.5 12.5 9.5L3.5 9.5C2.119 9.5 1 8.381 1 7ZM5.5 5.5A3 3 0 1 1 11.5 5.5A3 3 0 1 1 5.5 5.5Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path d="M3.625 11.375A0.875 0.875 0 1 1 5.375 11.375A0.875 0.875 0 1 1 3.625 11.375Z" fill="currentColor" />
      </g>
      <g>
        <path d="M7.125 12.625A0.875 0.875 0 1 1 8.875 12.625A0.875 0.875 0 1 1 7.125 12.625Z" fill="currentColor" />
      </g>
      <g>
        <path
          d="M10.625 11.375A0.875 0.875 0 1 1 12.375 11.375A0.875 0.875 0 1 1 10.625 11.375Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const WiStrongWind = icon('wind', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-o2'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path d="M2 12.5H9" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </mask>
    </defs>
    <g>
      <g mask={'url(#' + id + '-d-o2)'}>
        <g>
          <path
            opacity="0.4"
            d="M2 7H7.5A1.75 1.75 0 1 0 5.75 5.25"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
      <g mask={'url(#' + id + '-d-o2)'}>
        <g>
          <path
            d="M1.75 9.75H12.75A1.5 1.5 0 1 0 11.25 8.25"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
      <g>
        <path
          opacity="0.4"
          d="M2 12.5H9"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  </>
));
export const WifiOff = icon('wifi-off', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-o1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M3.119 6.759A8.806 8.806 0 0 1 12.881 6.759A0.75 0.75 0 0 1 13.048 7.856L12.89 8.051A0.75 0.75 0 0 1 11.893 8.204A7.056 7.056 0 0 0 4.107 8.204A0.75 0.75 0 0 1 3.11 8.051L2.952 7.856A0.75 0.75 0 0 1 3.119 6.759Z"
          fill="#000"
        />
      </mask>
      <mask id={id + '-d-g4'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M3.25 3.25L12.75 12.75"
            fill="none"
            stroke="#000"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </mask>
    </defs>
    <g>
      <g mask={'url(#' + id + '-d-g4)'}>
        <g mask={'url(#' + id + '-d-o1)'}>
          <g>
            <path
              opacity="0.4"
              d="M1.368 4.625A11.556 11.556 0 0 1 14.632 4.625A0.75 0.75 0 0 1 14.784 5.711L14.626 5.906A0.75 0.75 0 0 1 13.614 6.049A9.806 9.806 0 0 0 2.386 6.049A0.75 0.75 0 0 1 1.374 5.906L1.216 5.711A0.75 0.75 0 0 1 1.368 4.625Z"
              fill="currentColor"
            />
          </g>
        </g>
      </g>
      <g mask={'url(#' + id + '-d-g4)'}>
        <g>
          <path
            opacity="0.4"
            d="M3.119 6.759A8.806 8.806 0 0 1 12.881 6.759A0.75 0.75 0 0 1 13.048 7.856L12.89 8.051A0.75 0.75 0 0 1 11.893 8.204A7.056 7.056 0 0 0 4.107 8.204A0.75 0.75 0 0 1 3.11 8.051L2.952 7.856A0.75 0.75 0 0 1 3.119 6.759Z"
            fill="currentColor"
          />
        </g>
      </g>
      <g mask={'url(#' + id + '-d-g4)'}>
        <g>
          <path
            d="M4.892 8.891A6.056 6.056 0 0 1 11.108 8.891A0.75 0.75 0 0 1 11.306 10.007L11.147 10.203A0.75 0.75 0 0 1 10.183 10.378A4.306 4.306 0 0 0 5.817 10.378A0.75 0.75 0 0 1 4.853 10.203L4.694 10.007A0.75 0.75 0 0 1 4.892 8.891Z"
            fill="currentColor"
          />
        </g>
      </g>
      <g mask={'url(#' + id + '-d-g4)'}>
        <g>
          <path
            d="M6.765 11.022A3.306 3.306 0 0 1 9.235 11.022A0.75 0.75 0 0 1 9.538 12.19L8.777 13.129A1 1 0 0 1 7.223 13.129L6.462 12.19A0.75 0.75 0 0 1 6.765 11.022Z"
            fill="currentColor"
          />
        </g>
      </g>
      <g>
        <path
          d="M3.25 3.25L12.75 12.75"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  </>
));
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
export const Shuffle = icon('shuffle', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-g2'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M3 11.5H3.2L10.2 4.5H11.5"
            fill="none"
            stroke="#000"
            strokeWidth="3.692"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </mask>
      <mask id={id + '-d-o2'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M3 11.5H3.2L10.2 4.5H11.5"
          fill="none"
          stroke="#000"
          strokeWidth="1.846"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </mask>
      <mask id={id + '-d-g3'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M10.35 3.513C10.35 2.599 10.35 2.155 10.687 1.99C11.024 1.826 11.374 2.1 12.094 2.662L13.086 3.436C13.649 3.875 13.981 4.134 13.981 4.5C13.981 4.866 13.649 5.125 13.086 5.564L12.094 6.338C11.374 6.9 11.024 7.174 10.687 7.01C10.35 6.845 10.35 6.401 10.35 5.487Z"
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
        <g mask={'url(#' + id + '-d-g3)'}>
          <g mask={'url(#' + id + '-d-o2)'}>
            <g mask={'url(#' + id + '-d-g2)'}>
              <g>
                <path
                  opacity="0.4"
                  d="M3 4.5H3.2L10.2 11.5H11.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.846"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          </g>
        </g>
        <g mask={'url(#' + id + '-d-g3)'}>
          <g mask={'url(#' + id + '-d-o2)'}>
            <g mask={'url(#' + id + '-d-g2)'}>
              <g>
                <path
                  d="M10.35 10.513C10.35 9.599 10.35 9.155 10.687 8.99C11.024 8.826 11.374 9.1 12.094 9.662L13.086 10.436C13.649 10.875 13.981 11.134 13.981 11.5C13.981 11.866 13.649 12.125 13.086 12.564L12.094 13.338C11.374 13.9 11.024 14.174 10.687 14.01C10.35 13.845 10.35 13.401 10.35 12.487Z"
                  fill="currentColor"
                />
              </g>
            </g>
          </g>
        </g>
        <g>
          <path
            opacity="0.4"
            d="M3 11.5H3.2L10.2 4.5H11.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.846"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <g>
          <path
            d="M10.35 3.513C10.35 2.599 10.35 2.155 10.687 1.99C11.024 1.826 11.374 2.1 12.094 2.662L13.086 3.436C13.649 3.875 13.981 4.134 13.981 4.5C13.981 4.866 13.649 5.125 13.086 5.564L12.094 6.338C11.374 6.9 11.024 7.174 10.687 7.01C10.35 6.845 10.35 6.401 10.35 5.487Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>
  </>
));
export const History = icon(
  'history',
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
      <g>
        <path
          d="M8 4.75V8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g>
        <path
          d="M8 8H10.25"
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
export const ThumbsUp = icon(
  'thumbs-up',
  (id: string) => (
    <>
      <defs>
        <linearGradient id={id + '-loS-ki-thumbs-up'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.54" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id={id + '-upS-ki-thumbs-up'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.27" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.38" />
        </linearGradient>
        <filter
          id={id + '-sh-ki-thumbs-up'}
          x="-22"
          y="-22"
          width="66"
          height="66"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="2" />
          <feGaussianBlur stdDeviation="2" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.5412 0 0 0 0 0.7137 0 0 0 0 1 0 0 0 0.21 0" />
          <feBlend in2="BackgroundImageFix" mode="normal" result="shadow" />
          <feBlend in="SourceGraphic" in2="shadow" mode="normal" />
        </filter>
        <filter
          id={id + '-hi-ki-thumbs-up'}
          x="-22"
          y="-22"
          width="66"
          height="66"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="a"
          />
          <feOffset in="a" dy="0.7" />
          <feGaussianBlur stdDeviation="0.35" />
          <feComposite in2="a" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.5 0" />
          <feBlend in2="SourceGraphic" mode="overlay" />
        </filter>
        <mask id={id + '-ol-ki-thumbs-up-0'} maskUnits="userSpaceOnUse" x="-40" y="-40" width="111" height="109">
          <rect x="-40" y="-40" width="111" height="109" fill="#fff" />
          <path
            d="M5.4 11Q5.4 9.8 6.6 9.8L9.4 9.8Q10.6 9.8 11.18 8.75L13.542 4.476Q14.8 2.2 17 2.9L17.294 2.994Q19.2 3.6 19.007 5.591L18.696 8.805Q18.6 9.8 19.6 9.8L23 9.8Q25.6 9.8 25.238 12.375L24.162 20.025Q23.8 22.6 21.2 22.6L6.6 22.6Q5.4 22.6 5.4 21.4Z"
            fill="#000"
          />
        </mask>
      </defs>
      <g transform="translate(-2.325 -2.575) scale(1.15)">
        <g transform="translate(0 0) rotate(0 6.4 22.6)">
          <clipPath id={id + '-h-ki-thumbs-up'}>
            <path d="M5.4 11Q5.4 9.8 6.6 9.8L9.4 9.8Q10.6 9.8 11.18 8.75L13.542 4.476Q14.8 2.2 17 2.9L17.294 2.994Q19.2 3.6 19.007 5.591L18.696 8.805Q18.6 9.8 19.6 9.8L23 9.8Q25.6 9.8 25.238 12.375L24.162 20.025Q23.8 22.6 21.2 22.6L6.6 22.6Q5.4 22.6 5.4 21.4Z" />
          </clipPath>
          <path
            d="M5.4 11Q5.4 9.8 6.6 9.8L9.4 9.8Q10.6 9.8 11.18 8.75L13.542 4.476Q14.8 2.2 17 2.9L17.294 2.994Q19.2 3.6 19.007 5.591L18.696 8.805Q18.6 9.8 19.6 9.8L23 9.8Q25.6 9.8 25.238 12.375L24.162 20.025Q23.8 22.6 21.2 22.6L6.6 22.6Q5.4 22.6 5.4 21.4Z"
            fill="none"
            strokeWidth="1"
            stroke={'url(#' + id + '-upS-ki-thumbs-up)'}
          />
          <g filter={'url(#' + id + '-sh-ki-thumbs-up)'}>
            <g filter={'url(#' + id + '-hi-ki-thumbs-up)'}>
              <path
                d="M5.4 11Q5.4 9.8 6.6 9.8L9.4 9.8Q10.6 9.8 11.18 8.75L13.542 4.476Q14.8 2.2 17 2.9L17.294 2.994Q19.2 3.6 19.007 5.591L18.696 8.805Q18.6 9.8 19.6 9.8L23 9.8Q25.6 9.8 25.238 12.375L24.162 20.025Q23.8 22.6 21.2 22.6L6.6 22.6Q5.4 22.6 5.4 21.4Z"
                fill={'url(#' + id + '-upS-ki-thumbs-up)'}
              />
            </g>
          </g>
          <path
            d="M5.4 11Q5.4 9.8 6.6 9.8L9.4 9.8Q10.6 9.8 11.18 8.75L13.542 4.476Q14.8 2.2 17 2.9L17.294 2.994Q19.2 3.6 19.007 5.591L18.696 8.805Q18.6 9.8 19.6 9.8L23 9.8Q25.6 9.8 25.238 12.375L24.162 20.025Q23.8 22.6 21.2 22.6L6.6 22.6Q5.4 22.6 5.4 21.4Z"
            mask={'url(#' + id + '-ol-ki-thumbs-up-0)'}
            fill="none"
            strokeWidth="1.913"
            stroke="currentColor"
          />
          <path
            d="M0 -5Q0 -5 0 -5L10.6 -5Q10.6 -5 10.6 -5L10.6 30Q10.6 30 10.6 30L0 30Q0 30 0 30Z"
            clipPath={'url(#' + id + '-h-ki-thumbs-up)'}
            fill={'url(#' + id + '-loS-ki-thumbs-up)'}
          />
          <path
            d="M10.6 0V30M19.4 14.2H28M19.4 18.4H28"
            clipPath={'url(#' + id + '-h-ki-thumbs-up)'}
            fill="none"
            strokeWidth="1.043"
            strokeLinecap="round"
            stroke="currentColor"
          />
        </g>
      </g>
    </>
  ),
  '-2.5 -5.5 36 36',
);
export const ThumbsDown = icon(
  'thumbs-down',
  (id: string) => (
    <>
      <defs>
        <linearGradient id={id + '-loS-ki-thumbs-down'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.54" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id={id + '-upS-ki-thumbs-down'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.27" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.38" />
        </linearGradient>
        <filter
          id={id + '-sh-ki-thumbs-down'}
          x="-22"
          y="-22"
          width="66"
          height="66"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="2" />
          <feGaussianBlur stdDeviation="2" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.5412 0 0 0 0 0.7137 0 0 0 0 1 0 0 0 0.21 0" />
          <feBlend in2="BackgroundImageFix" mode="normal" result="shadow" />
          <feBlend in="SourceGraphic" in2="shadow" mode="normal" />
        </filter>
        <filter
          id={id + '-hi-ki-thumbs-down'}
          x="-22"
          y="-22"
          width="66"
          height="66"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="a"
          />
          <feOffset in="a" dy="0.7" />
          <feGaussianBlur stdDeviation="0.35" />
          <feComposite in2="a" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.5 0" />
          <feBlend in2="SourceGraphic" mode="overlay" />
        </filter>
        <mask id={id + '-ol-ki-thumbs-down-0'} maskUnits="userSpaceOnUse" x="-40" y="-40" width="111" height="109">
          <rect x="-40" y="-40" width="111" height="109" fill="#fff" />
          <path
            d="M5.4 3.6Q5.4 2.4 6.6 2.4L21.2 2.4Q23.8 2.4 24.162 4.975L25.238 12.625Q25.6 15.2 23 15.2L19.6 15.2Q18.6 15.2 18.696 16.195L19.007 19.409Q19.2 21.4 17.294 22.006L17 22.1Q14.8 22.8 13.542 20.524L11.18 16.25Q10.6 15.2 9.4 15.2L6.6 15.2Q5.4 15.2 5.4 14Z"
            fill="#000"
          />
        </mask>
      </defs>
      <g transform="translate(-2.325 -2.575) scale(1.15)">
        <g transform="translate(0 0) rotate(0 6.4 2.4)">
          <clipPath id={id + '-h-ki-thumbs-down'}>
            <path d="M5.4 3.6Q5.4 2.4 6.6 2.4L21.2 2.4Q23.8 2.4 24.162 4.975L25.238 12.625Q25.6 15.2 23 15.2L19.6 15.2Q18.6 15.2 18.696 16.195L19.007 19.409Q19.2 21.4 17.294 22.006L17 22.1Q14.8 22.8 13.542 20.524L11.18 16.25Q10.6 15.2 9.4 15.2L6.6 15.2Q5.4 15.2 5.4 14Z" />
          </clipPath>
          <path
            d="M5.4 3.6Q5.4 2.4 6.6 2.4L21.2 2.4Q23.8 2.4 24.162 4.975L25.238 12.625Q25.6 15.2 23 15.2L19.6 15.2Q18.6 15.2 18.696 16.195L19.007 19.409Q19.2 21.4 17.294 22.006L17 22.1Q14.8 22.8 13.542 20.524L11.18 16.25Q10.6 15.2 9.4 15.2L6.6 15.2Q5.4 15.2 5.4 14Z"
            fill="none"
            strokeWidth="1"
            stroke={'url(#' + id + '-upS-ki-thumbs-down)'}
          />
          <g filter={'url(#' + id + '-sh-ki-thumbs-down)'}>
            <g filter={'url(#' + id + '-hi-ki-thumbs-down)'}>
              <path
                d="M5.4 3.6Q5.4 2.4 6.6 2.4L21.2 2.4Q23.8 2.4 24.162 4.975L25.238 12.625Q25.6 15.2 23 15.2L19.6 15.2Q18.6 15.2 18.696 16.195L19.007 19.409Q19.2 21.4 17.294 22.006L17 22.1Q14.8 22.8 13.542 20.524L11.18 16.25Q10.6 15.2 9.4 15.2L6.6 15.2Q5.4 15.2 5.4 14Z"
                fill={'url(#' + id + '-upS-ki-thumbs-down)'}
              />
            </g>
          </g>
          <path
            d="M5.4 3.6Q5.4 2.4 6.6 2.4L21.2 2.4Q23.8 2.4 24.162 4.975L25.238 12.625Q25.6 15.2 23 15.2L19.6 15.2Q18.6 15.2 18.696 16.195L19.007 19.409Q19.2 21.4 17.294 22.006L17 22.1Q14.8 22.8 13.542 20.524L11.18 16.25Q10.6 15.2 9.4 15.2L6.6 15.2Q5.4 15.2 5.4 14Z"
            mask={'url(#' + id + '-ol-ki-thumbs-down-0)'}
            fill="none"
            strokeWidth="1.913"
            stroke="currentColor"
          />
          <path
            d="M0 -5Q0 -5 0 -5L10.6 -5Q10.6 -5 10.6 -5L10.6 30Q10.6 30 10.6 30L0 30Q0 30 0 30Z"
            clipPath={'url(#' + id + '-h-ki-thumbs-down)'}
            fill={'url(#' + id + '-loS-ki-thumbs-down)'}
          />
          <path
            d="M10.6 0V30M19.4 10.8H28M19.4 6.6H28"
            clipPath={'url(#' + id + '-h-ki-thumbs-down)'}
            fill="none"
            strokeWidth="1.043"
            strokeLinecap="round"
            stroke="currentColor"
          />
        </g>
      </g>
    </>
  ),
  '-2.5 -5.5 36 36',
);
export const ChevronUp = icon(
  'circle-chevron-down',
  <>
    <g transform="rotate(180 8 8)">
      <g>
        <g>
          <path opacity="0.4" d="M1 8A7 7 0 1 1 15 8A7 7 0 1 1 1 8Z" fill="currentColor" />
        </g>
        <g>
          <path
            d="M5 6.5L8 9.5L11 6.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </g>
  </>,
);
export const CircleCheck = Check;
export const PlayCircle = icon(
  'square-play',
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
          <path
            d="M6.18 7.789C6.18 6.431 6.18 5.734 6.7 5.45C7.22 5.165 7.807 5.541 8.95 6.272L9.28 6.484C10.259 7.11 10.795 7.453 10.795 8C10.795 8.547 10.259 8.89 9.28 9.516L8.95 9.728C7.807 10.459 7.22 10.835 6.7 10.55C6.18 10.266 6.18 9.569 6.18 8.211Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>
  </>,
);
export const Home = icon(
  'home',
  <>
    <g transform="translate(8 8) scale(1.083) translate(-8 -8)">
      <g>
        <g>
          <path
            opacity="0.4"
            d="M6.091 3.289C6.879 2.501 7.379 2.001 8 2.001C8.621 2.001 9.121 2.501 9.909 3.289L13.473 6.853C13.69 7.07 13.848 7.228 13.924 7.412C14 7.595 14 7.818 14 8.126L14 10.4C14 11.886 14 12.828 13.414 13.414C12.828 14 11.886 14 10.4 14L5.6 14C4.114 14 3.172 14 2.586 13.414C2 12.828 2 11.886 2 10.4L2 8.126C2 7.818 2 7.595 2.076 7.412C2.152 7.228 2.31 7.07 2.527 6.853Z"
            fill="currentColor"
          />
        </g>
        <g>
          <path
            d="M6.5 11C6.5 10.172 7.172 9.5 8 9.5L8 9.5C8.828 9.5 9.5 10.172 9.5 11L9.5 14L6.5 14Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>
  </>,
);
export const LayoutGrid = icon(
  'layout-grid',
  <>
    <g transform="translate(8 8) scale(1.083) translate(-8 -8)">
      <g>
        <g>
          <path
            opacity="0.4"
            d="M2 5.6C2 4.114 2 3.172 2.586 2.586C3.172 2 4.114 2 5.6 2L5.7 2C6.443 2 6.914 2 7.207 2.293C7.5 2.586 7.5 3.057 7.5 3.8L7.5 5.7C7.5 6.443 7.5 6.914 7.207 7.207C6.914 7.5 6.443 7.5 5.7 7.5L3.8 7.5C3.057 7.5 2.586 7.5 2.293 7.207C2 6.914 2 6.443 2 5.7ZM8.5 3.8C8.5 3.057 8.5 2.586 8.793 2.293C9.086 2 9.557 2 10.3 2L10.4 2C11.886 2 12.828 2 13.414 2.586C14 3.172 14 4.114 14 5.6L14 5.7C14 6.443 14 6.914 13.707 7.207C13.414 7.5 12.943 7.5 12.2 7.5L10.3 7.5C9.557 7.5 9.086 7.5 8.793 7.207C8.5 6.914 8.5 6.443 8.5 5.7ZM8.5 10.3C8.5 9.557 8.5 9.086 8.793 8.793C9.086 8.5 9.557 8.5 10.3 8.5L12.2 8.5C12.943 8.5 13.414 8.5 13.707 8.793C14 9.086 14 9.557 14 10.3L14 10.4C14 11.886 14 12.828 13.414 13.414C12.828 14 11.886 14 10.4 14L10.3 14C9.557 14 9.086 14 8.793 13.707C8.5 13.414 8.5 12.943 8.5 12.2ZM2 10.3C2 9.557 2 9.086 2.293 8.793C2.586 8.5 3.057 8.5 3.8 8.5L5.7 8.5C6.443 8.5 6.914 8.5 7.207 8.793C7.5 9.086 7.5 9.557 7.5 10.3L7.5 12.2C7.5 12.943 7.5 13.414 7.207 13.707C6.914 14 6.443 14 5.7 14L5.6 14C4.114 14 3.172 14 2.586 13.414C2 12.828 2 11.886 2 10.4Z"
            fill="currentColor"
          />
        </g>
        <g>
          <path
            d="M2 5.6C2 4.114 2 3.172 2.586 2.586C3.172 2 4.114 2 5.6 2L5.7 2C6.443 2 6.914 2 7.207 2.293C7.5 2.586 7.5 3.057 7.5 3.8L7.5 5.7C7.5 6.443 7.5 6.914 7.207 7.207C6.914 7.5 6.443 7.5 5.7 7.5L3.8 7.5C3.057 7.5 2.586 7.5 2.293 7.207C2 6.914 2 6.443 2 5.7Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>
  </>,
);
export const Files = icon('files', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-g1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M2 8.6C2 7.114 2 6.172 2.586 5.586C3.172 5 4.114 5 5.6 5L7.254 5C7.562 5 7.785 5 7.968 5.076C8.152 5.152 8.31 5.31 8.527 5.527L9.973 6.973C10.19 7.19 10.348 7.348 10.424 7.532C10.5 7.715 10.5 7.938 10.5 8.246L10.5 11.4C10.5 12.886 10.5 13.828 9.914 14.414C9.328 15 8.386 15 6.9 15L5.6 15C4.114 15 3.172 15 2.586 14.414C2 13.828 2 12.886 2 11.4Z"
            fill="#000"
            stroke="#000"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      </mask>
      <mask id={id + '-d-o1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M2 8.6C2 7.114 2 6.172 2.586 5.586C3.172 5 4.114 5 5.6 5L7.254 5C7.562 5 7.785 5 7.968 5.076C8.152 5.152 8.31 5.31 8.527 5.527L9.973 6.973C10.19 7.19 10.348 7.348 10.424 7.532C10.5 7.715 10.5 7.938 10.5 8.246L10.5 11.4C10.5 12.886 10.5 13.828 9.914 14.414C9.328 15 8.386 15 6.9 15L5.6 15C4.114 15 3.172 15 2.586 14.414C2 13.828 2 12.886 2 11.4Z"
          fill="#000"
        />
      </mask>
      <clipPath id={id + '-d-c2'} clipPathUnits="userSpaceOnUse">
        <path d="M8 3L14 3L14 9L9.8 9C9.057 9 8.586 9 8.293 8.707C8 8.414 8 7.943 8 7.2Z" />
      </clipPath>
    </defs>
    <g>
      <g mask={'url(#' + id + '-d-o1)'}>
        <g mask={'url(#' + id + '-d-g1)'}>
          <g>
            <path
              d="M5.5 4.6C5.5 3.114 5.5 2.172 6.086 1.586C6.672 1 7.614 1 9.1 1L10.754 1C11.062 1 11.285 1 11.468 1.076C11.652 1.152 11.81 1.31 12.027 1.527L13.473 2.973C13.69 3.19 13.848 3.348 13.924 3.532C14 3.715 14 3.938 14 4.246L14 7.4C14 8.886 14 9.828 13.414 10.414C12.828 11 11.886 11 10.4 11L9.1 11C7.614 11 6.672 11 6.086 10.414C5.5 9.828 5.5 8.886 5.5 7.4Z"
              fill="currentColor"
            />
          </g>
        </g>
      </g>
      <g>
        <path
          opacity="0.4"
          d="M2 8.6C2 7.114 2 6.172 2.586 5.586C3.172 5 4.114 5 5.6 5L7.254 5C7.562 5 7.785 5 7.968 5.076C8.152 5.152 8.31 5.31 8.527 5.527L9.973 6.973C10.19 7.19 10.348 7.348 10.424 7.532C10.5 7.715 10.5 7.938 10.5 8.246L10.5 11.4C10.5 12.886 10.5 13.828 9.914 14.414C9.328 15 8.386 15 6.9 15L5.6 15C4.114 15 3.172 15 2.586 14.414C2 13.828 2 12.886 2 11.4Z"
          fill="currentColor"
        />
      </g>
      <g>
        <g clipPath={'url(#' + id + '-d-c2)'}>
          <path
            d="M2 8.6C2 7.114 2 6.172 2.586 5.586C3.172 5 4.114 5 5.6 5L7.254 5C7.562 5 7.785 5 7.968 5.076C8.152 5.152 8.31 5.31 8.527 5.527L9.973 6.973C10.19 7.19 10.348 7.348 10.424 7.532C10.5 7.715 10.5 7.938 10.5 8.246L10.5 11.4C10.5 12.886 10.5 13.828 9.914 14.414C9.328 15 8.386 15 6.9 15L5.6 15C4.114 15 3.172 15 2.586 14.414C2 13.828 2 12.886 2 11.4Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>
  </>
));
export const Terminal = icon(
  'terminal',
  <>
    <g>
      <g>
        <path
          opacity="0.4"
          d="M1 7.4C1 5.171 1 3.757 1.879 2.879C2.757 2 4.171 2 6.4 2L9.6 2C11.829 2 13.243 2 14.121 2.879C15 3.757 15 5.171 15 7.4L15 8.6C15 10.829 15 12.243 14.121 13.121C13.243 14 11.829 14 9.6 14L6.4 14C4.171 14 2.757 14 1.879 13.121C1 12.243 1 10.829 1 8.6Z"
          fill="currentColor"
        />
      </g>
      <g>
        <path
          d="M4 6L6 8L4 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g>
        <path
          d="M7.5 10C7.5 9.655 7.78 9.375 8.125 9.375L10.875 9.375C11.22 9.375 11.5 9.655 11.5 10L11.5 10C11.5 10.345 11.22 10.625 10.875 10.625L8.125 10.625C7.78 10.625 7.5 10.345 7.5 10Z"
          fill="currentColor"
        />
      </g>
    </g>
  </>,
);
export const Component = icon('component', (id: string) => (
  <>
    <defs>
      <mask id={id + '-d-o2'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <path
          d="M7.045 9.662C7.439 9.268 7.689 9.018 8 9.018C8.311 9.018 8.561 9.268 8.955 9.662L9.847 10.554C10.241 10.948 10.491 11.198 10.491 11.509C10.491 11.82 10.241 12.07 9.847 12.464L8.955 13.356C8.561 13.75 8.311 14 8 14C7.689 14 7.439 13.75 7.045 13.356L6.153 12.464C5.759 12.07 5.509 11.82 5.509 11.509C5.509 11.198 5.759 10.948 6.153 10.554Z"
          fill="#000"
        />
      </mask>
    </defs>
    <g transform="translate(8 8) scale(1.083) translate(-8 -8)">
      <g>
        <g mask={'url(#' + id + '-d-o2)'}>
          <g>
            <path
              opacity="0.4"
              d="M7.045 2.644C7.439 2.25 7.689 2 8 2C8.311 2 8.561 2.25 8.955 2.644L9.847 3.536C10.241 3.93 10.491 4.18 10.491 4.491C10.491 4.802 10.241 5.052 9.847 5.446L8.955 6.338C8.561 6.732 8.311 6.982 8 6.982C7.689 6.982 7.439 6.732 7.045 6.338L6.153 5.446C5.759 5.052 5.509 4.802 5.509 4.491C5.509 4.18 5.759 3.93 6.153 3.536Z"
              fill="currentColor"
            />
          </g>
        </g>
        <g mask={'url(#' + id + '-d-o2)'}>
          <g>
            <path
              d="M10.554 6.153C10.948 5.759 11.198 5.509 11.509 5.509C11.82 5.509 12.07 5.759 12.464 6.153L13.356 7.045C13.75 7.439 14 7.689 14 8C14 8.311 13.75 8.561 13.356 8.955L12.464 9.847C12.07 10.241 11.82 10.491 11.509 10.491C11.198 10.491 10.948 10.241 10.554 9.847L9.662 8.955C9.268 8.561 9.018 8.311 9.018 8C9.018 7.689 9.268 7.439 9.662 7.045Z"
              fill="currentColor"
            />
          </g>
        </g>
        <g>
          <path
            opacity="0.4"
            d="M7.045 9.662C7.439 9.268 7.689 9.018 8 9.018C8.311 9.018 8.561 9.268 8.955 9.662L9.847 10.554C10.241 10.948 10.491 11.198 10.491 11.509C10.491 11.82 10.241 12.07 9.847 12.464L8.955 13.356C8.561 13.75 8.311 14 8 14C7.689 14 7.439 13.75 7.045 13.356L6.153 12.464C5.759 12.07 5.509 11.82 5.509 11.509C5.509 11.198 5.759 10.948 6.153 10.554Z"
            fill="currentColor"
          />
        </g>
        <g>
          <path
            d="M3.536 6.153C3.93 5.759 4.18 5.509 4.491 5.509C4.802 5.509 5.052 5.759 5.446 6.153L6.338 7.045C6.732 7.439 6.982 7.689 6.982 8C6.982 8.311 6.732 8.561 6.338 8.955L5.446 9.847C5.052 10.241 4.802 10.491 4.491 10.491C4.18 10.491 3.93 10.241 3.536 9.847L2.644 8.955C2.25 8.561 2 8.311 2 8C2 7.689 2.25 7.439 2.644 7.045Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>
  </>
));
export const Cursor = icon(
  'cursor',
  <>
    {' '}
    <g transform="translate(8 8) scale(1.083) translate(-8 -8)">
      <g>
        <g>
          <path
            opacity="0.4"
            d="M2.747 5.097C2.067 3.447 1.761 2.704 2.233 2.233C2.704 1.761 3.447 2.067 5.097 2.747L12.132 5.646C13.439 6.185 14.012 6.421 14.004 6.931C13.996 7.442 13.417 7.66 12.093 8.158L9.616 9.09C9.458 9.15 9.345 9.192 9.269 9.269C9.192 9.345 9.15 9.458 9.09 9.616L8.158 12.093C7.66 13.417 7.442 13.996 6.931 14.004C6.421 14.012 6.185 13.439 5.646 12.132Z"
            fill="currentColor"
          />
        </g>
        <g>
          <path
            d="M5.806 7.098C5.432 6.191 5.263 5.782 5.523 5.523C5.782 5.263 6.191 5.432 7.098 5.806L8.631 6.437C9.35 6.734 9.665 6.863 9.661 7.144C9.656 7.425 9.338 7.545 8.61 7.819L8.245 7.956C8.158 7.989 8.096 8.012 8.054 8.054C8.012 8.096 7.989 8.158 7.956 8.245L7.819 8.61C7.545 9.338 7.425 9.656 7.144 9.661C6.863 9.665 6.734 9.35 6.437 8.631Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>{' '}
  </>,
);
export const ExternalLink = icon('external-link', (id: string) => (
  <>
    {' '}
    <defs>
      <mask id={id + '-g1'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M7.25 8.75L11.5 4.5"
            fill="none"
            stroke="#000"
            strokeWidth="3.231"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </mask>
      <mask id={id + '-g2'} maskUnits="userSpaceOnUse" x="-2" y="-2" width="20" height="20">
        <rect x="-2" y="-2" width="20" height="20" fill="#fff" />
        <g>
          <path
            d="M10.044 3.844C9.283 3.083 8.941 2.741 9.094 2.37C9.248 2 9.731 2 10.807 2L12.65 2C13.207 2 13.561 2 13.78 2.22C14 2.439 14 2.793 14 3.35L14 5.193C14 6.269 14 6.752 13.63 6.906C13.259 7.059 12.917 6.717 12.156 5.956Z"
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
        <g mask={'url(#' + id + '-g2)'}>
          <g mask={'url(#' + id + '-g1)'}>
            <g>
              <path
                opacity="0.4"
                d="M2 9.3C2 7.443 2 6.264 2.732 5.532C3.464 4.8 4.643 4.8 6.5 4.8L6.7 4.8C8.557 4.8 9.736 4.8 10.468 5.532C11.2 6.264 11.2 7.443 11.2 9.3L11.2 9.5C11.2 11.357 11.2 12.536 10.468 13.268C9.736 14 8.557 14 6.7 14L6.5 14C4.643 14 3.464 14 2.732 13.268C2 12.536 2 11.357 2 9.5Z"
                fill="currentColor"
              />
            </g>
          </g>
        </g>
        <g>
          <path
            d="M7.25 8.75L11.5 4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.385"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <g>
          <path
            d="M10.044 3.844C9.283 3.083 8.941 2.741 9.094 2.37C9.248 2 9.731 2 10.807 2L12.65 2C13.207 2 13.561 2 13.78 2.22C14 2.439 14 2.793 14 3.35L14 5.193C14 6.269 14 6.752 13.63 6.906C13.259 7.059 12.917 6.717 12.156 5.956Z"
            fill="currentColor"
          />
        </g>
      </g>
    </g>{' '}
  </>
));
