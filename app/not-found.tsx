import Link from "next/link";
import { AppTop } from "@/components/app-shell";

export default function NotFound() {
  return (
    <div className="as">
      <a className="as-skip" href="#main">Skip to content</a>
      <AppTop name="Habits" tagline="Small daily things, one tick at a time" />
      <div className="as-page">
        <main id="main" className="as-main">
          <div className="as-empty">
            <strong>Page not found</strong>
            This page does not exist.
          </div>
          <p><Link className="as-button" href="/">Back to Habits</Link></p>
        </main>
      </div>
    </div>
  );
}
