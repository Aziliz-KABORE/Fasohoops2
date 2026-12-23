import Link from 'next/link';
import { ROUTES } from '@/app/routes';

export function FasoHoopsLogo({ to = ROUTES.home }: { to?: string }) {
  return (
    <Link
      href={to}
      className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none"
    >
      <svg
        width="38"
        height="38"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-ui group-hover:scale-105"
      >
        <circle cx="20" cy="20" r="18.5" fill="#16192B" stroke="#E8590C" strokeWidth="1.5" />
        <circle cx="20" cy="17" r="9" fill="#E8590C" />
        <path
          d="M11.5 17H28.5M20 8V26M14 10.5C16.8 13 16.8 21 14 23.5M26 10.5C23.2 13 23.2 21 26 23.5"
          stroke="#16192B"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M13 28.5L15.5 34H24.5L27 28.5"
          stroke="#F2A93B"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M14.5 31.2H25.5" stroke="#F2A93B" strokeWidth="1.2" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-base font-extrabold tracking-tight text-brand-navy dark:text-white">
          FasoHoops
        </span>
        <span className="text-[11px] font-extrabold tracking-widest text-brand-orange">.BF</span>
      </span>
    </Link>
  );
}
