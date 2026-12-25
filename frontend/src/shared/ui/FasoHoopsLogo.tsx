import Link from 'next/link';
import { ROUTES } from '@/app/routes';

export function FasoHoopsLogo({ to = ROUTES.home }: { to?: string }) {
  return (
    <Link
      href={to}
      className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none"
    >
      {/* Servi par /logo depuis src/app/(app)/logo.img/logo.img (repli sur public/logo.svg si vide) */}
      <img
        src="/logo"
        alt=""
        width={38}
        height={38}
        aria-hidden="true"
        className="h-[38px] w-[38px] shrink-0 rounded-xl object-contain transition-transform duration-ui group-hover:scale-105"
      />
      <span className="flex flex-col leading-none">
        <span className="text-base font-extrabold tracking-tight text-brand-navy dark:text-white">
          FasoHoops
        </span>
        <span className="text-[11px] font-extrabold tracking-widest text-brand-orange">.BF</span>
      </span>
    </Link>
  );
}
