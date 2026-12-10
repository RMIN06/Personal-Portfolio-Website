import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main-content" className="case-study min-h-screen">
      <div className="case-topline">
        <span>404 / A little off course</span>
      </div>
      <h1 className="case-title">
        A path yet
        <br />
        to be built.
      </h1>
      <p className="mt-8 max-w-md text-grey-2">
        This page doesn&apos;t exist. There&apos;s plenty to explore back at the
        portfolio.
      </p>
      <Link href="/" className="round-link mt-8">
        <span className="round-icon">←</span>Back to the portfolio
      </Link>
    </main>
  );
}
