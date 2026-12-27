// A short patch lead curls around a charcoal terminal on a sunny white desk.
// The amber cable enters the ribbed strain relief at (390,324). Its clear
// disconnected plug shows each conductor, the retaining clip and gold contacts.
import { Check } from '@/components/KubaiCore';
function Lead({ behind = false }: { behind?: boolean }) {
  const path = behind
    ? 'M178 222C132 224 72 225 72 289'
    : 'M72 289C72 413 235 410 250 334C266 253 132 300 192 358C232 397 321 382 390 324';
  return (
    <g fill="none" strokeWidth="20">
      <path d={path} stroke="#612400" opacity=".18" filter="url(#cord-shadow)" transform="translate(2 10)" />
      <path d={path} stroke="#9e3b0a" transform="translate(0 2)" />
      <path d={path} stroke="#eb520e" />
      <path d={path} stroke="#ff7720" strokeWidth="16" transform="translate(0 -2)" />
      <path d={path} stroke="#ff9a30" strokeWidth="9" transform="translate(0 -4)" />
      <path d={path} stroke="#ffbd60" strokeWidth="4" transform="translate(0 -5)" />
      <path d={path} stroke="#ae420c" opacity=".32" strokeWidth="20" strokeDasharray=".8 3.1" />
    </g>
  );
}
function Plug() {
  return (
    <g transform="translate(390 324) rotate(-40)">
      <defs>
        <linearGradient id="boot" x2="0" y2="1">
          <stop stopColor="#f6670d" />
          <stop offset=".15" stopColor="#ffac47" />
          <stop offset=".32" stopColor="#ff9136" />
          <stop offset=".76" stopColor="#fc5b0d" />
          <stop offset=".93" stopColor="#dc460a" />
          <stop offset="1" stopColor="#ad3606" />
        </linearGradient>
        <linearGradient id="clear-plug" x2="0" y2="1">
          <stop stopColor="#aab6c1" />
          <stop offset=".07" stopColor="#f9fcff" />
          <stop offset=".3" stopColor="#d5dce2" />
          <stop offset=".75" stopColor="#ebf6f8" />
          <stop offset=".9" stopColor="#afbecb" />
          <stop offset="1" stopColor="#748293" />
        </linearGradient>
        <linearGradient id="tip">
          <stop stopColor="#956228" />
          <stop offset=".45" stopColor="#ffe08a" />
          <stop offset=".8" stopColor="#e5a738" />
          <stop offset="1" stopColor="#a55d17" />
        </linearGradient>
      </defs>
      <rect x="0" y="-18" width="164" height="65" rx="16" filter="url(#cord-shadow)" fill="#3e2716" opacity=".16" />
      <path d="M83-32H143V-28H165V28H143V32H83Z" fill="url(#clear-plug)" stroke="#99a2ab" strokeWidth="1.5" />
      <rect x="102" y="-26" width="59" height="52" rx="3" fill="#ced3d1" stroke="#fff" />
      {['#fff9db', '#fe8630', '#f7fff8', '#4e80c6', '#fbf5e3', '#4fa666', '#fffef2', '#a06c40'].map((color, i) => (
        <g key={i} transform={'translate(0 ' + (i * 6.2 - 22) + ')'}>
          <rect x="97" y="-2.55" width="50" height="5.1" rx="2" fill={color} stroke="#646d7138" />
          <rect x="137" y="-2.1" width="24" height="4.2" rx="1" fill="url(#tip)" />
        </g>
      ))}
      <path d="M100 -30H143V30H100Z" fill="white" opacity=".15" />
      <path d="M110 -29L130 -29 113 29H92Z" fill="white" opacity=".35" />
      <rect x="121" y="-29" width="6" height="58" stroke="#fff" fill="#9dadae52" />
      <path d="M161 -27H165V26H162M151 -26V25" stroke="white" opacity=".7" strokeWidth="2" />
      <path d="M143 31V38H113L80 47H70V40L113 31Z" fill="url(#clear-plug)" stroke="#9ba1a5" />
      <path
        d="M-6 -15L51 -30Q56 -37 64 -37H91Q100 -37 100 -29V29Q100 37 91 37H64Q56 37 51 30L-6 15Z"
        fill="url(#boot)"
        stroke="#cf5311"
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={'translate(' + (i * 10 + 4) + ' 0)'}>
          <rect y={-14 - i * 2.6} width="4.8" height={28 + i * 5.2} rx="2.4" fill="#9e3005" opacity=".52" />
          <path d={'M5 ' + (-13 - i * 2.6) + 'v' + (26 + i * 5.2)} stroke="#ffc16c" strokeWidth="1.2" />
        </g>
      ))}
      <rect x="60" y="-36" width="34" height="72" rx="4" fill="url(#boot)" stroke="#ffc783" strokeOpacity=".75" />
      <path
        d="M68 -23H86M68 -17H86M68 -11H86M68 -5H86M68 1H86M68 7H86M68 13H86M68 19H86"
        stroke="#ad3707"
        opacity=".56"
        strokeWidth="2"
      />
    </g>
  );
}
export function PortRelease() {
  return (
    <div className="port-release">
      <svg className="patch-lead" viewBox="0 0 600 450">
        <defs>
          <filter id="cord-shadow" x="-60%" y="-80%" width="240%" height="300%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <Lead behind />
      </svg>
      <div className="port-terminal">
        <div className="terminal-bar">
          <i />
          <i />
          <i />
        </div>
        <div className="terminal-cmd">
          <b>$</b> kkp <span>3000</span>
        </div>
        <div className="terminal-result">
          <Check strokeWidth={2.2} />
          端口 3000 已释放
        </div>
      </div>
      <svg className="patch-lead" viewBox="0 0 600 450">
        <Lead />
        <Plug />
        <path
          d="M488 173l-1 -19M510 180l12 -21M524 199l24 -7"
          stroke="#ff8e20"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  );
}
