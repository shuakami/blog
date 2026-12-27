// A query on the studio desk. The returned avatar peels off the page as a
// die-cut sticker, with a white edge under the hat, hair and folded arms.
// The original artwork supplies its colour. The window sits in soft daylight.
import { CircleCheck } from '@/components/KubaiCore';
function AvatarSticker() {
  const outline =
    'M4 212 38 194 8 192 89 104 55 78 56 54 111 9 129 8 155 32 197 0H337L336 25 440 52 412 72Q475 133 488 212C507 297 510 348 468 391L479 456 465 464 465 483 423 491 421 452Q391 457 368 435C350 446 342 440 332 438L388 491 376 529Q258 597 118 543Q124 469 159 439L145 435 151 446Q113 446 85 421L91 436Q31 416 33 314L37 308Q16 301 2 289Z';
  return (
    <svg className="api-sticker" viewBox="-22 -32 560 630" fill="none">
      <defs>
        <clipPath id="avatar-cut">
          <path d={outline} />
        </clipPath>
      </defs>
      <path d={outline} stroke="white" fill="white" strokeLinejoin="round" strokeWidth="36" />
      <image href="/friends/assets/avatars/shuakami.jpg" width="560" height="560" clipPath="url(#avatar-cut)" />
    </svg>
  );
}

export function ApiPreview() {
  return (
    <div className="api-scene">
      <div className="api-client">
        <div className="api-title">
          <i />
          Uapi <small>uapis.cn</small>
        </div>
        <div className="api-request">
          <b>GET</b>
          <code>/api/v1/avatar/gravatar</code>
        </div>
        <dl className="api-response">
          <div>
            <dt>email</dt>
            <dd>shuakami@sdjz.wiki</dd>
          </div>
          <div>
            <dt>s</dt>
            <dd>256</dd>
          </div>
          <div>
            <dt>d</dt>
            <dd>retro</dd>
          </div>
        </dl>
      </div>
      <div className="api-success">
        <CircleCheck strokeWidth={2.2} />
        200 OK <span>Gravatar</span>
      </div>
      <AvatarSticker />
      <svg
        viewBox="0 0 76 68"
        className="api-rays"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
      >
        <path d="m10 24 6-18M35 33l24-19M49 55l21-2" />
      </svg>
    </div>
  );
}
