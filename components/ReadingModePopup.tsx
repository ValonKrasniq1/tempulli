"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type Mode = "desktop" | "swipe" | "grid";

const STORAGE_KEY = "tempulli-reading-mode-intro-v1";

const modes: {
  id: Mode;
  title: string;
  subtitle: string;
}[] = [
  {
    id: "desktop",
    title: "Desktop",
    subtitle: "Pamja klasike",
  },
  {
    id: "swipe",
    title: "Swipe Feed",
    subtitle: "Rrëshqit për lajmin tjetër.",
  },
  {
    id: "grid",
    title: "Grid",
    subtitle: "Shumë lajme bashkë",
  },
];

export default function ReadingModePopup() {
  const router = useRouter();
  const pathname = usePathname();

  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState<Mode>("swipe");

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) !== "seen") {
        const timer = window.setTimeout(() => {
          setVisible(true);
        }, 1800);

        return () => window.clearTimeout(timer);
      }
    } catch {
      // Nëse storage nuk lejohet, nuk e bllokojmë website-in.
    }
  }, []);

  useEffect(() => {
    if (!visible) return;

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closePopup();
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [visible]);

  function closePopup() {
    try {
      localStorage.setItem(STORAGE_KEY, "seen");
    } catch {
      // Vazhdon normalisht edhe pa localStorage.
    }

    setVisible(false);
  }

  function continueWithMode() {
    closePopup();

    if (selected === "desktop") {
      router.push("/");
      return;
    }

    const target =
      selected === "swipe"
        ? "/discover?view=feed"
        : "/discover?view=grid";

    if (pathname === "/discover") {
      router.replace(target);
      router.refresh();
    } else {
      router.push(target);
    }
  }

  if (!visible) return null;

  return (
    <div className="tmp-overlay" role="presentation">
      <style>{`
        .tmp-overlay {
          position: fixed;
          inset: 0;
          z-index: 2147483000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          background: rgba(0,0,0,.78);
          backdrop-filter: blur(7px);
          -webkit-backdrop-filter: blur(7px);
          font-family: Arial, Helvetica, sans-serif;
        }

        .tmp-modal {
          width: 100%;
          max-width: 620px;
          max-height: calc(100dvh - 32px);
          overflow-y: auto;
          position: relative;
          color: #fff;
          background: #191b20;
          border: 1px solid #41434a;
          border-radius: 22px;
          padding: 30px;
          box-shadow: 0 24px 90px rgba(0,0,0,.6);
          animation: tmp-appear .45s ease both;
        }

        .tmp-close {
          position: absolute;
          right: 16px;
          top: 16px;
          width: 32px;
          height: 32px;
          border: 0;
          border-radius: 50%;
          color: #fff;
          background: #303239;
          font-size: 22px;
          line-height: 1;
          cursor: pointer;
        }

        .tmp-brand {
          text-align: center;
          font-weight: 900;
          font-size: 22px;
          letter-spacing: -1px;
        }

        .tmp-brand span {
          color: #d41c3d;
        }

        .tmp-title {
          margin: 20px 0 8px;
          font-size: 26px;
          line-height: 1.2;
          font-weight: 850;
          text-align: center;
        }

        .tmp-subtitle {
          margin: 0 0 25px;
          color: #a1a1aa;
          text-align: center;
          font-size: 14px;
        }

        .tmp-options {
          display: grid;
          grid-template-columns: repeat(3, minmax(0,1fr));
          gap: 12px;
        }

        .tmp-option {
          min-width: 0;
          border: 2px solid #363941;
          border-radius: 13px;
          background: #111317;
          padding: 10px;
          color: #fff;
          text-align: left;
          cursor: pointer;
          transition: border-color .2s, background .2s;
        }

        .tmp-option:hover {
          border-color: #8b4555;
        }

        .tmp-option.active {
          border-color: #d41c3d;
          background: #301d26;
        }

        .tmp-screen {
          height: 175px;
          overflow: hidden;
          border-radius: 7px;
          background: #090a0d;
          padding: 8px;
        }

        .tmp-screen-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .tmp-logo-line {
          width: 44%;
          height: 5px;
          border-radius: 4px;
          background: #eee;
        }

        .tmp-red-line {
          width: 11px;
          height: 5px;
          border-radius: 4px;
          background: #d41c3d;
        }

        .tmp-line {
          height: 5px;
          margin-top: 6px;
          border-radius: 4px;
          background: #727987;
        }

        .tmp-image {
          border-radius: 4px;
          background: linear-gradient(135deg,#626b78,#303641);
        }

        .tmp-desktop-content {
          animation: tmp-scroll 5s ease-in-out infinite;
        }

        .tmp-desktop-hero {
          height: 64px;
          margin-top: 7px;
        }

        .tmp-mini-row {
          display: flex;
          gap: 5px;
          margin-top: 8px;
        }

        .tmp-mini-row .tmp-image {
          flex: 1;
          height: 36px;
        }

        .tmp-feed-window {
          height: 150px;
          overflow: hidden;
        }

        .tmp-feed-track {
          animation: tmp-feed 5s ease-in-out infinite;
        }

        .tmp-feed-item {
          height: 150px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .tmp-feed-item .tmp-image {
          flex: 1;
        }

        .tmp-feed-item .tmp-line {
          margin: 0;
        }

        .tmp-grid-track {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 7px;
          animation: tmp-grid 5s ease-in-out infinite;
        }

        .tmp-grid-tile .tmp-image {
          height: 42px;
        }

        .tmp-grid-tile .tmp-line {
          height: 4px;
          margin-top: 4px;
        }

        .tmp-option-title {
          margin-top: 13px;
          font-size: 15px;
          font-weight: 800;
          text-align: center;
        }

        .tmp-option-subtitle {
          min-height: 37px;
          margin-top: 6px;
          color: #a1a1aa;
          font-size: 12px;
          line-height: 1.4;
          text-align: center;
        }

        .tmp-check {
          height: 18px;
          margin-top: 6px;
          color: #fb7185;
          text-align: center;
          font-size: 12px;
        }

        .tmp-continue {
          width: 100%;
          margin-top: 25px;
          padding: 15px;
          border: 0;
          border-radius: 11px;
          color: #fff;
          background: #d41c3d;
          font-size: 15px;
          font-weight: 800;
          cursor: pointer;
        }

        .tmp-continue:hover {
          background: #b91635;
        }

        .tmp-later {
          display: block;
          width: 100%;
          margin-top: 10px;
          padding: 11px;
          border: 0;
          background: transparent;
          color: #a1a1aa;
          font-size: 13px;
          cursor: pointer;
        }

        @keyframes tmp-appear {
          from {
            opacity: 0;
            transform: translateY(18px) scale(.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes tmp-scroll {
          0%,20% { transform: translateY(0); }
          50%,75% { transform: translateY(-34px); }
          100% { transform: translateY(0); }
        }

        @keyframes tmp-feed {
          0%,18% { transform: translateY(0); }
          30%,52% { transform: translateY(-150px); }
          64%,86% { transform: translateY(-300px); }
          100% { transform: translateY(0); }
        }

        @keyframes tmp-grid {
          0%,20% { transform: translateY(0); }
          50%,75% { transform: translateY(-48px); }
          100% { transform: translateY(0); }
        }

        @media (max-width: 600px) {
          .tmp-overlay {
            padding: 12px;
          }

          .tmp-modal {
            padding: 19px 12px;
            border-radius: 19px;
          }

          .tmp-brand {
            font-size: 18px;
          }

          .tmp-title {
            font-size: 20px;
            margin-top: 17px;
          }

          .tmp-subtitle {
            font-size: 12px;
            margin-bottom: 19px;
          }

          .tmp-options {
            gap: 6px;
          }

          .tmp-option {
            padding: 5px;
            border-radius: 10px;
          }

          .tmp-screen {
            height: 132px;
            padding: 5px;
          }

          .tmp-feed-window {
            height: 111px;
          }

          .tmp-feed-item {
            height: 111px;
          }

          .tmp-feed-track {
            animation-name: tmp-feed-mobile;
          }

          .tmp-desktop-hero {
            height: 43px;
          }

          .tmp-mini-row .tmp-image {
            height: 25px;
          }

          .tmp-grid-tile .tmp-image {
            height: 29px;
          }

          .tmp-grid-track {
            gap: 5px;
          }

          .tmp-option-title {
            font-size: 11px;
            margin-top: 9px;
          }

          .tmp-option-subtitle {
            font-size: 10px;
            min-height: 31px;
          }

          .tmp-check {
            font-size: 10px;
          }

          .tmp-continue {
            font-size: 13px;
            margin-top: 17px;
            padding: 13px;
          }

          @keyframes tmp-feed-mobile {
            0%,18% { transform: translateY(0); }
            30%,52% { transform: translateY(-111px); }
            64%,86% { transform: translateY(-222px); }
            100% { transform: translateY(0); }
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .tmp-modal,
          .tmp-desktop-content,
          .tmp-feed-track,
          .tmp-grid-track {
            animation: none !important;
          }
        }
      `}</style>

      <div
        className="tmp-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tmp-title"
        aria-describedby="tmp-subtitle"
      >
        <button
          type="button"
          className="tmp-close"
          aria-label="Mbyll"
          onClick={closePopup}
        >
          ×
        </button>

        <div className="tmp-brand">
          TEMPULLI<span>.</span>
        </div>

        <h2 className="tmp-title" id="tmp-title">
          Lajmet, në mënyrën tënde.
        </h2>

        <p className="tmp-subtitle" id="tmp-subtitle">
          Zgjidh si dëshiron t&apos;i lexosh lajmet.
        </p>

        <div className="tmp-options">
          {modes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={`tmp-option ${
                selected === mode.id ? "active" : ""
              }`}
              onClick={() => setSelected(mode.id)}
              aria-pressed={selected === mode.id}
            >
              <div className="tmp-screen">
                <div className="tmp-screen-top">
                  <div className="tmp-logo-line" />
                  <div className="tmp-red-line" />
                </div>

                {mode.id === "desktop" && (
                  <div className="tmp-desktop-content">
                    <div className="tmp-line" style={{ width: "90%" }} />
                    <div className="tmp-image tmp-desktop-hero" />
                    <div className="tmp-line" style={{ width: "85%" }} />
                    <div className="tmp-mini-row">
                      <div className="tmp-image" />
                      <div className="tmp-image" />
                    </div>
                    <div className="tmp-mini-row">
                      <div className="tmp-image" />
                      <div className="tmp-image" />
                    </div>
                  </div>
                )}

                {mode.id === "swipe" && (
                  <div className="tmp-feed-window">
                    <div className="tmp-feed-track">
                      {["#693c49", "#28646a", "#755b3b"].map(
                        (color) => (
                          <div className="tmp-feed-item" key={color}>
                            <div
                              className="tmp-image"
                              style={{
                                background: `linear-gradient(135deg,${color},#343c48)`,
                              }}
                            />
                            <div
                              className="tmp-line"
                              style={{ width: "90%" }}
                            />
                            <div
                              className="tmp-line"
                              style={{ width: "55%" }}
                            />
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {mode.id === "grid" && (
                  <div className="tmp-grid-track">
                    {Array.from({ length: 8 }, (_, index) => (
                      <div className="tmp-grid-tile" key={index}>
                        <div className="tmp-image" />
                        <div className="tmp-line" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="tmp-option-title">
                {mode.title}
              </div>

              <div className="tmp-option-subtitle">
                {mode.subtitle}
              </div>

              <div className="tmp-check">
                {selected === mode.id ? "✓ Zgjedhur" : ""}
              </div>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="tmp-continue"
          onClick={continueWithMode}
        >
          Vazhdo me{" "}
          {modes.find((mode) => mode.id === selected)?.title}
          {" →"}
        </button>

        <button
          type="button"
          className="tmp-later"
          onClick={closePopup}
        >
          Jo tani, vazhdo me pamjen aktuale
        </button>
      </div>
    </div>
  );
}