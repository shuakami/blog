// The studio desk in afternoon light. The projects share soft shadows, but
// each object tells its own story, from a sunset photograph to a die-cut sticker.
import { PortRelease } from './Port';
import { Mailbox } from './Mailbox';
import { ApiPreview } from './Uapi';
import { Scenery } from './Scenery';
import type { collection } from './Collection';

function Backup() {
  return (
    <div className="backup">
      <div className="folio-back fibre" />
      <div className="photo-print contact-print fibre">
        <Scenery mood={0} leap={0} paused />
      </div>
      <div className="chat-print fibre">
        <strong>聊天记录</strong>
        <div>
          <i />
          今天去看海了
        </div>
        <div>有照片吗？</div>
        <div>
          <i />
          还有一只小黑猫！
        </div>
      </div>
      <div className="photo-print fibre">
        <Scenery mood={1} leap={0} paused />
      </div>
      <div className="folio-cover fibre">
        <div className="folder-tab">
          <b>QQ Chat Exporter</b>
          <small>TXT &nbsp; JSON &nbsp; HTML</small>
        </div>
      </div>
    </div>
  );
}

function Review() {
  return (
    <div className="patch-art">
      <div className="issue-note">
        <small>shuakami / qq-chat-exporter</small>
        <strong>为导出的消息添加 ID</strong>
        <span>支持在 HTML 中定位到指定消息</span>
      </div>
      <div className="review-diff">
        <header>
          <i />
          Ciallo Agent <span>#75</span>
        </header>
        <div className="diff-block">
          <small>ModernHtmlExporter.ts</small>
          <code>− &nbsp; &lt;div class="message"&gt;</code>
          <code>
            + &nbsp; &lt;div <b>id="msg-${'{message.id}'}"</b>
          </code>
          <code>+ &nbsp; &nbsp; &nbsp; &nbsp;class="message"&gt;</code>
        </div>
        <footer>
          <i />
          Pull request <b>+2</b>
          <span>−1</span>
        </footer>
      </div>
      <div className="ciallo-seal">
        <i />
      </div>
    </div>
  );
}

// The event ticket carries the sample player's actual placement and score.
function Finals() {
  return (
    <div className="arena">
      <div className="ticket fibre">
        <div className="match">
          <header>
            THE FINALS <span>RANKED</span>
          </header>
          <strong>#433</strong>
          <div className="score">
            <b>[BAN]Dizzy</b> 51,979 RS
          </div>
          <div className="streaks" />
        </div>
        <div className="stub">
          <b>RUBY</b>
          <i />
          <small>9507</small>
        </div>
      </div>
      <div className="ruby">
        <svg viewBox="0 0 100 100">
          <path d="M30 9H70L95 42 50 92 5 42Z" fill="#ff143f" />
          <path d="M5 42 30 9 34 42 50 92Z" fill="#a10736" />
          <path d="M95 42 70 9 66 42 50 92Z" fill="#87042a" />
          <path d="M30 9 50 19 34 42ZM70 9 50 19 66 42Z" fill="#ffa0ac" />
          <path d="M30 9 70 9 50 19Z" fill="#fff9ed" />
          <path d="M5 42 34 42 30 9Z" fill="#ff6379" />
          <path d="M34 42 50 19 66 42Z" fill="#ff4463" />
          <path d="M66 42 70 9 95 42Z" fill="#ee2858" />
          <path d="M34 42H66L50 92Z" fill="#d8023d" />
        </svg>
      </div>
    </div>
  );
}

// A tiny memory companion on a ball chain. Its display is a pixel grid.
function Amy() {
  return (
    <div className="memory">
      <svg className="bead-loop" viewBox="0 0 210 145">
        <defs>
          <radialGradient id="bead" cx=".32" cy=".24" r=".78">
            <stop stopColor="#ffeed2" />
            <stop offset=".36" stopColor="#ffbd62" />
            <stop offset=".86" stopColor="#b75f28" />
            <stop offset="1" stopColor="#fc9a42" />
          </radialGradient>
        </defs>
        <ellipse cx="99" cy="71" rx="84" ry="55" fill="none" stroke="#c87837" strokeWidth="3" />
        {Array.from({ length: 28 }, (_, i) => (
          <circle
            key={i}
            cx={99 + 84 * Math.cos((i * Math.PI) / 14)}
            cy={71 + 55 * Math.sin((i * Math.PI) / 14)}
            r="7.5"
            fill="url(#bead)"
          />
        ))}
      </svg>
      <div className="pet-body">
        <b>AmyAlmond</b>
        <div className="pixel-face">
          <svg viewBox="0 0 42 30" shapeRendering="crispEdges" fill="currentColor">
            <path d="M10 8h2v2h2v2h7v-2h2V8h2v5h2v3h2v6h-2v2h-3v2H11v-2H8v-2H6v-6h2v-3h2z" />
            <path d="M12 16h2v3h-2zm10 0h2v3h-2zm-6 4h4v1h-4z" fill="#fff8c9" />
            <path className="heart" d="M30 4h2v2h2V4h2v1h1v3h-1v1h-1v1h-1v1h-2v-1h-1V9h-1V8h-1V5h1Z" fill="#ca573f" />
          </svg>
        </div>
        <div className="pet-keys">
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="reply-note">记得你呀，Shuakami</div>
    </div>
  );
}

function Vaiiya() {
  return (
    <div className="credentials">
      <svg className="lanyard" viewBox="0 0 105 109" fill="none">
        <path
          d="M68 92C43 62 17 36 23 24C26 17 42 15 52 15C64 15 79 17 82 24C88 37 66 67 38 92"
          stroke="#1d1e22"
          strokeWidth="27"
        />
        <path d="M22 30C22 44 42 62 68 92" stroke="#383940" strokeWidth="27" />
        <path d="M22 30C22 44 42 62 68 92" stroke="#121317" strokeWidth="26" strokeDasharray="1.4 1.6" opacity=".38" />
      </svg>
      <div className="pass">
        <div className="pass-logo" />
        <div className="pass-face">
          <div className="wave-lines">
            {Array.from({ length: 32 }, (_, i) => (
              <i key={i} style={{ transform: 'translateX(' + i * 4 + 'em) rotate(' + i * 2 + 'deg)' }} />
            ))}
          </div>
        </div>
        <div className="pass-floor">
          <span>Vaiiya</span>
          <b>ACCESS</b>
          <i />
        </div>
      </div>
      <div className="pass-clip" />
    </div>
  );
}

function Clipzy() {
  return (
    <div className="clippings">
      <div className="clip-sheet fibre">
        <b>Clipzy</b>
        <span>paste.sdjz.wiki</span>
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="clip-photo fibre">
        <Scenery mood={2} leap={0} paused />
      </div>
      <div className="clip-note fibre">
        <b>分享给你</b>
        <span>昨晚的海.png</span>
      </div>
      <svg viewBox="0 0 110 200" className="wire-clip">
        <defs>
          <path id="clip-wire" d="M13 62V146A42 42 0 0 0 97 146V41A30 30 0 1 0 37 41V144A18 18 0 0 0 73 144V55" />
        </defs>
        <g fill="none" strokeLinecap="round">
          <use href="#clip-wire" stroke="#1f49b6" strokeWidth="14" />
          <use href="#clip-wire" stroke="#317afa" strokeWidth="12" x="-1" y="-1" />
          <use href="#clip-wire" stroke="#80bbff" strokeWidth="4" x="-3" y="-3" />
        </g>
      </svg>
    </div>
  );
}

function Remote() {
  return (
    <div className="crt">
      <div className="crt-stand" />
      <div className="crt-shell">
        <div className="crt-rim">
          <div className="crt-glass">
            <div>
              <b>ssh</b> studio
              <br />
              Connected
              <br />
              <br />$ tmux ls
              <br />
              desk: 1 window
              <br />$ <i />
            </div>
          </div>
        </div>
        <div className="crt-label">
          SSH <b>MCP</b>
        </div>
        <div className="crt-vents" />
        <i />
      </div>
    </div>
  );
}

// A matching stamp from the same coastline as the two photos in the folder.
// It tucks behind the enamel body and carries a three-line cancellation.
function Post() {
  return (
    <>
      <div className="coast-postage">
        <div className="stamp-paper">
          <Scenery mood={1} leap={0} paused />
          <svg viewBox="0 0 190 80" fill="none" stroke="currentColor" strokeWidth="2.3">
            <circle cx="51" cy="40" r="35" />
            <circle cx="51" cy="40" r="28" />
            <g strokeWidth="3">
              <path d="M64 28Q92 17 114 27T168 25" />
              <path d="M64 40Q92 29 114 39T168 37" />
              <path d="M64 52Q92 41 114 51T168 49" />
            </g>
          </svg>
        </div>
      </div>
      <Mailbox />
    </>
  );
}

const objects: Record<(typeof collection)[number][0], React.ComponentType> = {
  uapi: ApiPreview,
  'qq-chat-exporter': Backup,
  'ciallo-agent': Review,
  'the-finals-bot': Finals,
  'amyalmond-bot': Amy,
  vaiiya: Vaiiya,
  clipzy: Clipzy,
  'mcp-mail-tool': Post,
  'ssh-mcp-tool': Remote,
  kkp: PortRelease,
};

export function Artwork({ slug }: { slug: keyof typeof objects }) {
  const ObjectOnDesk = objects[slug];
  return (
    <div className="exhibit" aria-hidden>
      <ObjectOnDesk />
    </div>
  );
}
