// Lake post, midday. A barn swallow banks left above the card. Its beak
// grips the envelope corner at (89,190). Ivory paper, indigo flight feathers,
// a warm red bib and a matching seal. Far wing behind the belly, near wing
// anchored at the shoulder, forked streamers trailing off to the right.
export function Swallow() {
  return (
    <svg
      className="post-bird"
      viewBox="0 0 390 312"
      fill="none"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id="mail-ink" x2=".8" y2=".9">
          <stop stopColor="#183588" />
          <stop offset=".58" stopColor="#245bcb" />
          <stop offset="1" stopColor="#153488" />
        </linearGradient>
        <linearGradient id="air-feather" x2=".65" y2="1">
          <stop stopColor="#387fff" />
          <stop offset=".7" stopColor="#1f55c5" />
          <stop offset="1" stopColor="#162f78" />
        </linearGradient>
        <filter id="wing-print" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".54" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComposite in2="SourceGraphic" operator="in" />
          <feBlend in2="SourceGraphic" mode="soft-light" />
        </filter>
      </defs>
      <g stroke="#172e65" strokeWidth="2.6">
        <g transform="translate(89 190) rotate(-31)">
          <rect x="-97" y="0" width="97" height="67" rx="3" fill="#fff9e8" />
          <path fill="#ffebcb" d="M-94 65l44-38L-3 65Z" stroke="#c39c72" strokeWidth="1.2" />
          <path fill="#fff9e8" d="M-96 2l44 38q4 3 8 0L-2 2" strokeWidth="1.8" />
          <path d="M-53 39a5 5 0 1 0 10 0a5 5 0 1 0-10 0" fill="#f4552e" stroke="#e44b27" />
          <path d="M-90 5h84M-90 61h84" strokeDasharray="7 14" stroke="#fa542d" strokeWidth="4" />
          <path d="M-80 5h77M-80 61h77" strokeDasharray="7 14" stroke="#235bc1" strokeWidth="4" />
        </g>
        <g fill="url(#mail-ink)">
          <path d="M163 187C208 198 227 245 310 280Q275 281 242 262L264 277Q238 275 214 259L226 269Q184 255 162 220Z" />
          <path d="M171 201Q201 207 243 250Q214 237 195 225L212 246Q182 234 171 201" fill="#fef7de" stroke="none" />
          <path d="M219 171C274 179 321 147 376 141C362 150 317 159 287 183C306 201 347 208 375 223Q305 216 232 198Z" />
        </g>
        <path
          fill="#376fdb"
          d="M270 178Q311 156 348 149Q295 167 270 186M292 197L359 218Q319 212 292 197"
          stroke="none"
        />
        <path
          d="M95 182C111 120 158 119 202 146C238 166 252 178 291 181Q255 203 214 213C155 233 129 205 109 190Z"
          fill="url(#mail-ink)"
        />
        <path
          d="M115 191C143 167 161 181 184 190C212 207 250 195 274 189C222 218 169 239 115 191Z"
          fill="#fff9e8"
          stroke="none"
        />
        <path d="M116 194Q162 220 195 211Q239 205 267 195C208 222 161 237 116 194" fill="#bcd5ef" stroke="none" />
        <path d="M100 178Q121 179 146 171Q137 190 159 205Q125 207 100 178" fill="#fa4b25" stroke="none" />
        <path d="M104 163Q123 146 140 155Q127 152 107 172Z" fill="#ff7440" stroke="none" />
        <path d="M90 190L114 174L120 182L90 190Z" fill="#1a2e5a" />
        <path d="M89 190L117 183" stroke="#ffe9bc" strokeWidth="1.5" />
        <circle cx="130" cy="165" r="8" fill="#122044" stroke="#fff6db" />
        <circle cx="128" cy="163" r="2.7" fill="white" stroke="none" />
        <path d="M144 148Q155 145 165 151M146 153l9 1" stroke="#7faeff" strokeWidth="2" />
        <g className="swift-wing">
          <path
            d="M159 157C186 93 264 45 355 18Q323 60 276 90L309 74Q293 100 244 124L272 117Q253 142 219 154L240 151Q215 178 181 179"
            fill="url(#air-feather)"
            filter="url(#wing-print)"
          />
          <path d="M174 139Q225 70 341 26Q233 76 174 139" fill="#72aaff" stroke="none" />
          <path
            d="M187 153Q216 111 289 80Q222 130 187 153M202 154L244 135Q231 153 202 154"
            fill="#fff9e9"
            stroke="none"
          />
          <path
            d="M211 131Q272 83 328 49M231 127L288 92M229 145L254 131M180 161L190 164M175 156L182 159"
            stroke="#0e397d"
            strokeWidth="1.8"
          />
          <path d="M186 126Q211 101 245 83M203 119L226 104" stroke="#adceff" strokeWidth="1.6" />
        </g>
      </g>
      <path
        d="M90 96q1 17 13 19-13 3-15 17-1-13-13-17 13-3 15-19M144 77l3 10 10 3-10 2-3 11-3-11-10-2 10-3Z"
        fill="#ffb11f"
      />
    </svg>
  );
}
