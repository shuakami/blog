// A sunny blue letterbox on the desk. The paper hangs from the recessed slot,
// the raised flag pivots on its dark pin and the rolled bottom edge touches
// the ground. Sky-blue enamel, ultramarine shade, cream paper and vermilion.
export function Mailbox() {
  return (
    <svg className="mailbox-model" viewBox="0 0 600 450" fill="none">
      <defs>
        <linearGradient id="box-enamel" x1=".43" y1="0" x2=".67" y2=".9">
          <stop stopColor="#689ffb" />
          <stop offset=".16" stopColor="#99cfff" />
          <stop offset=".28" stopColor="#649cf2" />
          <stop offset=".52" stopColor="#356dd1" />
          <stop offset=".88" stopColor="#3058aa" />
          <stop offset="1" stopColor="#1d4aae" />
        </linearGradient>
        <linearGradient id="box-door" x1=".05" y1="0" x2=".74" y2="1">
          <stop stopColor="#8cbefa" />
          <stop offset=".55" stopColor="#568dea" />
          <stop offset="1" stopColor="#3b77df" />
        </linearGradient>
        <linearGradient id="box-trim">
          <stop stopColor="#3374eb" />
          <stop offset=".25" stopColor="#245ac6" />
          <stop offset=".43" stopColor="#3377fa" />
          <stop offset=".5" stopColor="#16459d" />
          <stop offset="1" stopColor="#153f99" />
        </linearGradient>
        <linearGradient id="box-paper" x1=".44" y1="0" x2=".49" y2="1">
          <stop stopColor="#999181" />
          <stop offset=".08" stopColor="#fffef6" />
          <stop offset="1" stopColor="#fff5df" />
        </linearGradient>
        <linearGradient id="box-flag" x1="0" y1=".25" x2=".87" y2=".68">
          <stop stopColor="#ff8960" />
          <stop offset=".24" stopColor="#ff5035" />
          <stop offset="1" stopColor="#e8251c" />
        </linearGradient>
        <linearGradient id="box-pivot" x2=".5" y2="1">
          <stop stopColor="#414561" />
          <stop offset=".57" stopColor="#202639" />
          <stop offset="1" stopColor="#13192c" />
        </linearGradient>
        <filter id="box-base-shadow" x="-50%" y="-80%" width="200%" height="260%">
          <feGaussianBlur stdDeviation="13" />
        </filter>
        <filter id="box-lip-shadow" x="-50%" y="-80%" width="200%" height="260%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <path id="box-floor" d="M104 330L291 383L506 311L322 262Z" />
        <path id="box-face" d="M98 315V203C98 136 142 103 196 119C259 137 297 196 297 259V374Z" />
        <path id="box-letter" d="M0 0H160L147 89Q146 95 140 95H-8Q-13 95-12 89Z" />
        <path
          id="signal"
          d="M368 217V53Q368 47 375 45L448 22Q455 20 455 27V69Q455 76 450 77L386 97V212Q386 224 376 226Q368 227 368 217Z"
        />
      </defs>
      <use href="#box-floor" y="8" opacity=".17" fill="#182448" filter="url(#box-base-shadow)" />
      <use href="#box-floor" opacity=".21" fill="#182448" filter="url(#box-lip-shadow)" />
      <path
        d="M98 310V200Q98 127 158 112L358 54C436 30 507 97 507 189V299Q507 307 498 310L296 378Z"
        fill="url(#box-enamel)"
      />
      <path d="M349 58C419 35 499 98 499 189V302" stroke="#a8dbff" opacity=".45" strokeWidth="2" />
      <path d="M107 310L297 366L503 300V311L299 382L107 327Z" fill="url(#box-trim)" />
      <path d="M287 365L507 292V302L287 375Z" fill="#123c91" />
      <path d="M287 365L507 292" stroke="#669df7" strokeWidth="2.6" />
      <use href="#box-face" x="10" y="-2" fill="#163f92" />
      <use href="#box-face" x="6" y="-1" fill="#2859c3" stroke="#d2f4ff" strokeWidth="2.5" />
      <use href="#box-face" fill="url(#box-door)" stroke="#5798fb" strokeWidth="3" />
      <use
        href="#box-face"
        transform="translate(14 17) scale(.93 .925)"
        stroke="#bfe2ff"
        strokeWidth="2.2"
        opacity=".78"
      />
      <use
        href="#box-face"
        transform="translate(15 19) scale(.93 .925)"
        stroke="#1245ae"
        opacity=".42"
        strokeWidth="2.4"
      />
      <g transform="matrix(1 .3 0 1 118 204)">
        <path d="M-20 107L179 107V121H-20Z" fill="#255ac2" />
        <rect x="-18" y="107" width="196" height="2.6" rx="1.3" fill="#8bc5ff" />
        <rect x="20" y="104" width="34" height="14" rx="5" fill="url(#box-door)" stroke="#2456b4" />
        <rect x="111" y="104" width="34" height="14" rx="5" fill="url(#box-door)" stroke="#2456b4" />
        <rect x="-3" y="-13" width="166" height="26" rx="10" fill="#153772" stroke="#94caff" strokeWidth="1.6" />
        <rect x="1" y="-10" width="158" height="18" rx="8" fill="#101e3a" />
        <g className="mail-letter" transform="skewX(-5)">
          <use href="#box-letter" x="2" y="6" filter="url(#box-lip-shadow)" fill="#0c2764" opacity=".39" />
          <use href="#box-letter" fill="url(#box-paper)" stroke="#ded4bf" strokeWidth="1" />
          <path d="M-10 92 59 41H87L145 91" fill="#fffaf0" stroke="#ddcdb0" />
          <path d="M0 2 62 60Q68 66 77 61L159 2" fill="#dcc9a8" opacity=".63" />
          <path d="M0 0 63 54Q69 59 77 54L159 0" fill="url(#box-paper)" stroke="#e7d9bf" />
          <path d="M71 68C62 59 52 53 58 46C63 41 69 45 72 49C78 42 89 42 88 50C87 57 79 62 71 68Z" fill="#ed4936" />
        </g>
        <rect x="-4" y="-18" width="170" height="17" rx="6" fill="#133c9d" />
        <rect x="-6" y="-21" width="170" height="17" rx="5" fill="url(#box-door)" stroke="#205bc4" />
        <path d="M-2 -20H159" stroke="#add9ff" strokeWidth="2" />
      </g>
      <g transform="matrix(1 -.323 0 1 404 290)">
        <text textAnchor="middle" fontSize="38" fontWeight="850" letterSpacing="-1" fontStyle="italic" fill="#eff7ff">
          MAIL
        </text>
        <path d="M-55 8H53" stroke="#d9ebff" strokeWidth="3.5" />
      </g>
      <g className="mail-signal">
        <use href="#signal" x="-5" y="1" fill="#a41c21" />
        <use href="#signal" fill="url(#box-flag)" stroke="#cf2d22" strokeWidth="1.1" />
        <path d="M370 209V55Q370 49 376 47L448 24" stroke="#ffc4a4" strokeWidth="2" />
      </g>
      <ellipse cx="376" cy="216" rx="19" ry="22" fill="#16347b" opacity=".32" />
      <ellipse cx="374" cy="212" rx="18" ry="20" fill="#b42b21" />
      <ellipse cx="377" cy="211" rx="17" ry="19" fill="url(#box-flag)" />
      <ellipse cx="378" cy="211" rx="10" ry="11" fill="url(#box-pivot)" stroke="#f68a5e" strokeWidth="1.3" />
      <path d="M375 215L382 207" stroke="#666875" strokeWidth="2.4" />
    </svg>
  );
}
