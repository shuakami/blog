import { still } from '@/app/games/stills';
// A collection of keepsakes laid on the studio desk. Midday light hits
// the upper edges of the chip, prints, pass, field journal and acrylic.
// The fern rests on the photo and the tape holds its stem to the paper.
import '../../app/style/keepsakes.css';
function Fern() {
  return (
    <svg className="pressed" viewBox="0 0 170 330" fill="#627344">
      {[0, 1, 2].map((k) => (
        <g
          key={k}
          transform={
            [
              'translate(91 298) rotate(-17) scale(.87 .83)',
              'translate(87 282) rotate(13) scale(.88 1.03)',
              'translate(90 273) rotate(-37) scale(.6 .61)',
            ][k]
          }
          fill={['#707842', '#424f2c', '#859153'][k]}
        >
          <path d="M0 14Q-16 -153 6 -245Q-10 -153 3 14Z" />
          {Array.from({ length: 16 }, (_, i) =>
            [-1, 1].map((d) => (
              <path
                key={i + d * 100}
                transform={`translate(${(-Math.sin((i / 15) * Math.PI) * 6 - 2).toFixed(4)},${-48 - i * 12 + (d < 0 ? 4 : 0)}) scale(${(d * (0.27 + 0.78 * Math.sin((i + 2) * 0.178))).toFixed(4)} ${0.9 - i * 0.025}) rotate(${-i * 2})`}
                d="M0 0Q13 -14 23 -13L22 -11Q31 -16 39 -14L38 -12 50 -15Q40 -5 31 -4L32 -6Q22 1 15 -2L16 -4Z"
              />
            )),
          )}
        </g>
      ))}
    </svg>
  );
}
export function Ticket({ index, shot }: { index: number; shot: number; title: string }) {
  const photo = <img loading="lazy" decoding="async" className="souvenir-photo" src={still(index, shot)} alt="" />;
  switch (index) {
    case 0:
      return (
        <span className="shard object">
          <span className="chip-gold" />
          <span className="chip-case fibre">
            <span className="chip-warn" />
            <small>NC &nbsp; / &nbsp; 2077</small>
            <span className="chip-dots">＋　＋</span>
            {photo}
            <b>NIGHT CITY</b>
            <i>BD</i>
            <span className="bars" />
          </span>
        </span>
      );
    case 1:
      return (
        <span className="game-memory object">
          <span className="old-print fibre">
            <img loading="lazy" decoding="async" src={still(1, (shot + 1) % 3)} alt="" />
          </span>
          <span className="instax fibre">
            {photo}
            <b>The Last of Us</b>
            <small>Part I</small>
          </span>
          <Fern />
          <span className="tape" />
        </span>
      );
    case 2:
      return (
        <span className="sleeve object">
          <span className="record-side">
            <span />
            <i />
          </span>
          <span className="game-jacket fibre">
            {photo}
            <b>
              THE LAST
              <br />
              OF US <em>II</em>
            </b>
            <span className="groove-mark">SIDE A &nbsp; / &nbsp; 33 ⅓ RPM</span>
          </span>
        </span>
      );
    case 3:
      return (
        <span className="arena object">
          <span className="lanyard" />
          <span className="event-pass fibre">
            <i />
            <b>THE FINALS</b>
            {photo}
            <strong>ALL ACCESS</strong>
            <small>PLAYER &nbsp; / &nbsp; 04</small>
            <span className="bars" />
          </span>
        </span>
      );
    case 4:
      return (
        <span className="explore object">
          <span className="binding fibre">
            <em>FIELD NOTES</em>
            <b>Palworld</b>
            <small>PALPAGOS ISLANDS</small>
          </span>
          <span className="snap-print fibre">{photo}</span>
          <span className="elastic" />
          <svg viewBox="0 0 116 116" className="explorer-pin">
            <circle cx="58" cy="58" r="53" fill="#ffca44" stroke="white" strokeWidth="7" />
            <path d="M18 70Q35 59 53 76T98 70M25 82Q39 76 54 87T91 81" fill="none" stroke="#137b80" strokeWidth="6" />
            <path d="M29 60 52 27 66 49 74 38 94 66Q80 80 61 66T29 60" fill="#167c7c" />
            <path fill="white" d="M42 42 52 27 64 45 54 41 50 46Z" />
          </svg>
        </span>
      );
    default:
      return (
        <span className="android object">
          <span className="glasswing" />
          <span className="identity">
            {photo}
            <span className="android-lit" />
            <b>DETROIT</b>
            <em>BECOME HUMAN</em>
            <small>RK800</small>
            <svg viewBox="0 0 120 105">
              <path d="M5 5H115L60 98Z" fill="#10ccff" />
              <path d="M26 17H94L60 75Z" fill="#0757c3" />
            </svg>
          </span>
        </span>
      );
  }
}
