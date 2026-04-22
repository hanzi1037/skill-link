const paths = {
  search: 'M10.5 3a7.5 7.5 0 1 0 4.55 13.43l3.26 3.27 1.42-1.42-3.27-3.26A7.5 7.5 0 0 0 10.5 3Zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z',
  star: 'M12 2l2.9 6.2 6.8.7-5.1 4.6 1.5 6.7L12 17l-6.1 3.2 1.5-6.7L2.3 8.9l6.8-.7L12 2z',
  bell: 'M12 22a2.5 2.5 0 0 0 2.5-2.5h-5A2.5 2.5 0 0 0 12 22ZM19 17v-6a7 7 0 1 0-14 0v6l-2 2v1h18v-1l-2-2Z',
  message: 'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2Z',
  check: 'M20.3 5.7a1 1 0 0 0-1.4 0L9 15.6l-3.9-3.9a1 1 0 1 0-1.4 1.4l4.6 4.6a1 1 0 0 0 1.4 0L20.3 7.1a1 1 0 0 0 0-1.4Z',
  shield: 'M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Zm-1.2 13.6-3.3-3.3 1.4-1.4 1.9 1.9 4.1-4.1 1.4 1.4-5.5 5.5Z',
  lock: 'M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 0 1 6 0v3H9Z',
  dollar: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm.9 15.5V19h-1.6v-1.4c-1.8-.2-3.3-1.2-3.5-3.1h1.9c.1 1 .9 1.6 2.3 1.6 1.5 0 2-.7 2-1.5 0-1-1-1.5-2.8-2-2-.5-3.2-1.3-3.2-3 0-1.4 1.2-2.6 3.2-2.8V5h1.6v1.5c1.8.3 2.9 1.4 3 2.9h-1.9c0-.8-.6-1.5-1.9-1.5-1.2 0-1.9.6-1.9 1.3 0 .9.9 1.3 2.7 1.8 2 .5 3.3 1.4 3.3 3.2 0 1.7-1.2 2.8-3.2 3.2Z',
  chat: 'M3 4h18v12H7l-4 4V4Zm4 4v2h10V8H7Zm0 4v2h7v-2H7Z',
  chevronDown: 'M6 9l6 6 6-6',
  chevronRight: 'M9 6l6 6-6 6',
  plus: 'M12 5v14m-7-7h14',
  clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 10h4v2h-6V7h2v5Z',
  user: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm-8 10a8 8 0 1 1 16 0H4Z',
  logout: 'M10 17l5-5-5-5v3H3v4h7v3Zm2-14h7a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-7v-2h7V5h-7V3Z',
  settings: 'M19.4 15a7.4 7.4 0 0 0 0-6l2-1.6-2-3.4-2.4.8a7.5 7.5 0 0 0-5.2-3l-.4-2.6h-4l-.4 2.6a7.5 7.5 0 0 0-5.2 3L-.6 4l-2 3.4L-.4 9a7.4 7.4 0 0 0 0 6l-2 1.6 2 3.4 2.4-.8a7.5 7.5 0 0 0 5.2 3l.4 2.6h4l.4-2.6a7.5 7.5 0 0 0 5.2-3l2.4.8 2-3.4L19.4 15ZM12 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z',
  moon: 'M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10Z',
  sun: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm0-4v2m0 18v2M4.2 4.2l1.4 1.4m12.8 12.8 1.4 1.4M1 12h2m18 0h2M4.2 19.8l1.4-1.4m12.8-12.8 1.4-1.4',
  filter: 'M3 5h18M6 12h12M10 19h4',
  grid: 'M3 3h8v8H3V3Zm0 10h8v8H3v-8Zm10-10h8v8h-8V3Zm0 10h8v8h-8v-8Z',
  package: 'M12 2 3 7v10l9 5 9-5V7l-9-5Zm0 2.2L18.8 8 12 11.8 5.2 8 12 4.2Z',
  briefcase: 'M10 3h4a2 2 0 0 1 2 2v1h5v14H3V6h5V5a2 2 0 0 1 2-2Zm0 3h4V5h-4v1Z',
  verified: 'm12 1 2.5 2 3-1 1 3 3 1-1 3 2 2.5-2 2.5 1 3-3 1-1 3-3-1L12 23l-2.5-2-3 1-1-3-3-1 1-3L1.5 12l2-2.5-1-3 3-1 1-3 3 1L12 1Zm-1.1 14.5L17 9.4l-1.4-1.4-4.7 4.7-2.1-2.1-1.4 1.4 3.5 3.5Z',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm-1 7V3.5L18.5 9H13Z',
  arrowRight: 'M5 12h14m-7-7 7 7-7 7',
  send: 'M2 21 23 12 2 3v7l15 2-15 2v7Z',
  menu: 'M4 6h16M4 12h16M4 18h16',
  x: 'M6 6l12 12M6 18 18 6',
  warning: 'M12 2 1 21h22L12 2Zm0 5 7.5 13h-15L12 7Zm-1 4v4h2v-4h-2Zm0 6v2h2v-2h-2Z',
  download: 'M12 3v12m0 0 4-4m-4 4-4-4M4 21h16',
};

export default function Icon({ name, size = 18, className = '', stroke = false }) {
  const d = paths[name];
  if (!d) return null;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={stroke ? 'none' : 'currentColor'}
      stroke={stroke ? 'currentColor' : undefined}
      strokeWidth={stroke ? 2 : undefined}
      strokeLinecap={stroke ? 'round' : undefined}
      strokeLinejoin={stroke ? 'round' : undefined}
      className={`inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
