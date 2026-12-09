const PATHS = {
  bag: <><path d="M5.5 8.5h13l-1 11h-11z" /><path d="M9 9V6.5a3 3 0 0 1 6 0V9" /></>,
  user: <><circle cx="12" cy="8" r="3.5" /><path d="M5.7 20c.5-4 2.6-6 6.3-6s5.8 2 6.3 6" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  heart: <path d="M20 9c0 5-8 10-8 10S4 14 4 9a4 4 0 0 1 7-2.5A4 4 0 0 1 20 9z" />,
  cube: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9" /></>,
  check: <path d="m5 12 4 4 10-10" />,
  star: <path d="m12 4 2.3 4.9 5.2.7-3.8 3.7.9 5.3-4.6-2.6-4.6 2.6.9-5.3L4.5 9.6l5.2-.7z" />,
  shield: <><path d="M12 3 5 6v5c0 4.6 2.5 7.7 7 10 4.5-2.3 7-5.4 7-10V6z" /><path d="m9 12 2 2 4-4" /></>,
  lens: <><circle cx="8" cy="12" r="5" /><circle cx="16" cy="12" r="5" /><path d="M13 12h-2M3 10 1 9M21 10l2-1" /></>,
  eye: <><path d="M3 12c2.2-4 5.2-6 9-6s6.8 2 9 6c-2.2 4-5.2 6-9 6s-6.8-2-9-6z" /><circle cx="12" cy="12" r="2.5" /></>,
  rotate: <><path d="M8 5H5v3M5.5 8a8 8 0 1 1-.3 7" /><path d="m9 12 2 2 4-5" /></>
}

export default function Icon({ name, filled = false }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={filled ? { fill: 'currentColor', stroke: 'none' } : undefined}>
      {PATHS[name]}
    </svg>
  )
}
