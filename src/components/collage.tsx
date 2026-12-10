/* eslint-disable @next/next/no-img-element */
// The cut-out photo collage from the design system. Decorative: one label describes the whole thing.
export function Collage() {
  return (
    <div
      className="stage"
      role="img"
      aria-label="A scrapbook collage of football photos: players lined up before a play, a crowd, and a football"
    >
      <div className="extra scrap s-stripes" />
      <div className="piece extra p-crowd">
        <div className="frame">
          <img src="/img/crowd.jpg" alt="" />
        </div>
      </div>
      <div className="extra scrap s-news" />
      <div className="piece main">
        <div className="frame">
          <img src="/img/scrimmage.jpg" alt="" />
        </div>
      </div>
      <div className="piece extra p-yard">
        <div className="frame">
          <img src="/img/yardlines.jpg" alt="" />
        </div>
        <span className="hand">sunday</span>
      </div>
      <div className="piece extra p-laces">
        <div className="frame">
          <img src="/img/laces.jpg" alt="" />
        </div>
      </div>
      <img className="extra p-ball" src="/img/ball.webp" alt="" />
      <span className="extra tapebit t1" />
      <span className="extra tapebit t2" />
      <svg
        className="extra doodle d-star"
        viewBox="0 0 60 60"
        aria-hidden="true"
      >
        <path
          d="M30 4c2 9 4 15 7 19 5 1 11 1 19 1-7 4-12 8-15 12 1 5 3 11 6 19-7-5-12-9-17-11-5 3-10 6-17 11 3-8 5-14 6-19-4-4-8-8-15-12 8 0 14 0 19-1 3-4 5-10 7-19z"
          fill="var(--c-accent2)"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className="extra note">game day!</span>
      <svg
        className="extra doodle d-arrow"
        viewBox="0 0 60 50"
        aria-hidden="true"
      >
        <path
          d="M5 6c14-3 32 4 44 30M49 36c-4-3-9-4-14-4M49 36c1-5 1-10-1-15"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
