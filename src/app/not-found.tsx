'use client';
import Link from '@/components/shell/PageLink';
import { Dream, SummerPrint } from '@/components/summer/Dream';
export default function NotFound() {
  return (
    <section className="missed">
      <Dream className="lost-print fibre" label="去湖边">
        <SummerPrint aspect={1.94} />
        <span>CDIV</span>
      </Dream>
      <h1>What&rsquo;s gone, and what&rsquo;s past help, should be past grief.</h1>
      <p>The page thou seekest is fled, and left no word of whither it went.</p>
      <Link href="/">Index</Link>{' '}
      <button className="lost-back" onClick={() => history.back()}>
        Go back
      </button>
    </section>
  );
}
