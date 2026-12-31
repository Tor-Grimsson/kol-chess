import { useId } from 'react'

// The app's mark, the bishop with the diagonal cut: the same drawing as public/svg/favicon.svg, in the text's ink.
export default function ChessMark({ size = 24 }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g transform="translate(12 12) scale(1.17) translate(-12 -12)">
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24" style={{ maskType: 'luminance' }}>
          <rect width="24" height="24" fill="#fff" />
          <path d="M18.2 7.2L12.2 13.6" stroke="#000" strokeWidth="1.25" strokeLinecap="butt" />
        </mask>
        <g mask={`url(#${id})`} fill="currentColor">
          <circle cx="12" cy="4.1" r="2.1" />
          <path d="M12 5.4C15 7.8 18.7 10.4 18.7 13.3C18.7 15.5 17.3 16.9 15.6 17.5H8.4C6.7 16.9 5.3 15.5 5.3 13.3C5.3 10.4 9 7.8 12 5.4Z" />
          <path d="M8.3 17.2H15.7C15.9 18.7 17.6 19.2 19.6 19.5V22H4.4V19.5C6.4 19.2 8.1 18.7 8.3 17.2Z" />
        </g>
      </g>
    </svg>
  )
}
