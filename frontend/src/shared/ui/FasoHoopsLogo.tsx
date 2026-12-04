import { Link } from 'react-router-dom';
import { ROUTES } from '@/app/routes';

export function FasoHoopsLogo({ to = ROUTES.home }: { to?: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 focus-visible:outline-none">
      <svg
        width="38"
        height="38"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="20" cy="20" r="19" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
        <circle cx="20" cy="17" r="9.5" fill="#E8590C" />
        <path
          d="M11 17H29M20 7.5V26.5M13.5 10.5C16.5 13 16.5 21 13.5 23.5M26.5 10.5C23.5 13 23.5 21 26.5 23.5"
          stroke="#16192B"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M13 28.5L15.5 34H24.5L27 28.5"
          stroke="#16192B"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M14.5 31.2H25.5" stroke="#16192B" strokeWidth="1.2" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-sans text-base font-bold tracking-tight text-brand-navy dark:text-white">
          FasoHoops
        </span>
        <span className="text-[11px] font-bold tracking-wider text-brand-orange">.BF</span>
      </span>
    </Link>
  );
}
