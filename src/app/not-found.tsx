import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start px-4 py-24 sm:px-6 sm:py-32">
      <p className="font-mono text-sm text-fg-muted">
        <span className="text-accent">amer@samman:~$</span> cd ./this-page
      </p>
      <p className="mt-1 font-mono text-sm text-danger">cd: no such file or directory: this-page</p>
      <h1 className="mt-8 text-4xl font-semibold tracking-tight text-fg sm:text-5xl">404: page not found</h1>
      <p className="mt-4 max-w-lg text-lg text-fg-secondary">
        The page you&apos;re looking for doesn&apos;t exist or has moved.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className={buttonStyles.primary}>
          Back home
        </Link>
        <Link href="/#work" className={buttonStyles.secondary}>
          See projects
        </Link>
      </div>
    </div>
  );
}
