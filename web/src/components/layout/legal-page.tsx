import Link from "next/link";
import type { ReactNode } from "react";
import { APP_NAME, ROUTES } from "@/constants";

interface LegalPageProps {
	title: string;
	updated: string;
	children: ReactNode;
}

export function LegalPage({ title, updated, children }: LegalPageProps) {
	return (
		<div className="min-h-dvh bg-brand px-5 py-8 text-cream sm:px-12">
			<div className="mx-auto max-w-[760px]">
				<Link href={ROUTES.home} className="text-sm font-semibold text-lime hover:underline">
					← {APP_NAME}
				</Link>
				<article className="mt-6 rounded-[28px] bg-white p-6 text-ink sm:p-10 [&_h2]:mb-2 [&_h2]:mt-7 [&_h2]:text-lg [&_h2]:font-extrabold [&_li]:mb-1.5 [&_p]:my-2 [&_ul]:pl-5 [&_ul]:list-disc text-[15px] leading-relaxed">
					<h1 className="m-0 text-[30px] font-extrabold tracking-[-0.03em]">{title}</h1>
					<p className="m-0 mt-1 text-sm text-muted">Last updated {updated}</p>
					{children}
				</article>
			</div>
		</div>
	);
}
