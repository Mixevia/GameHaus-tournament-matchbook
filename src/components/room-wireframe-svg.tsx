export function RoomWireframeSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 960 540"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <g id="tv-group" stroke="#D6F25A" strokeWidth="1.4" strokeOpacity="0.85">
        <rect id="tv-bezel" x="331" y="151" width="298" height="173" rx="2" />
        <rect id="tv-panel" x="337" y="157" width="286" height="161" />
        <line id="tv-diag-1" x1="337" y1="157" x2="623" y2="318" strokeOpacity="0.45" />
        <line id="tv-diag-2" x1="623" y1="157" x2="337" y2="318" strokeOpacity="0.45" />
        <line id="tv-mid-v" x1="480" y1="157" x2="480" y2="318" strokeOpacity="0.45" />
        <line id="tv-mid-h" x1="337" y1="237.5" x2="623" y2="237.5" strokeOpacity="0.45" />
        <path id="tv-foot-left" d="M362 324 L348 341 L356 341 L371 324" />
        <path id="tv-foot-right" d="M598 324 L612 341 L604 341 L589 324" />
      </g>
      <g id="stand-group" stroke="#D6F25A" strokeWidth="1.3" strokeOpacity="0.72">
        <rect id="stand-top" x="307" y="341" width="346" height="14" />
        <rect id="stand-shelf" x="307" y="401" width="346" height="10" />
        <line id="stand-leg-left" x1="312" y1="355" x2="312" y2="480" />
        <line id="stand-leg-right" x1="648" y1="355" x2="648" y2="480" />
      </g>
      <g id="console-group" stroke="#D6F25A" strokeWidth="1.4" strokeOpacity="0.88">
        <rect id="console-body" x="428" y="370" width="104" height="31" rx="1" />
        <line id="console-seam" x1="428" y1="386" x2="532" y2="386" strokeOpacity="0.6" />
        <line id="console-cord" x1="480" y1="341" x2="480" y2="370" strokeOpacity="0.4" />
      </g>
      <g id="table-group" stroke="#D6F25A" strokeWidth="1.2" strokeOpacity="0.65">
        <polygon id="table-top" points="354,432 606,432 642,482 318,482" />
        <line id="table-edge-front" x1="318" y1="482" x2="642" y2="482" />
        <line id="table-leg-l" x1="342" y1="482" x2="342" y2="520" />
        <line id="table-leg-r" x1="618" y1="482" x2="618" y2="520" />
      </g>
      <g id="controller-left" stroke="#D6F25A" strokeWidth="1.3" strokeOpacity="0.9">
        <path
          id="pad-left-shell"
          d="M376 446 C376 436 392 433 403 437 L424 437 C435 433 451 436 451 446 L457 472 C457 480 446 483 440 475 L433 463 L394 463 L387 475 C381 483 370 480 370 472 Z"
        />
        <circle id="pad-left-stick-1" cx="401" cy="454" r="5" />
        <circle id="pad-left-stick-2" cx="426" cy="454" r="5" />
      </g>
      <g id="controller-right" stroke="#D6F25A" strokeWidth="1.3" strokeOpacity="0.9">
        <path
          id="pad-right-shell"
          d="M509 446 C509 436 525 433 536 437 L557 437 C568 433 584 436 584 446 L590 472 C590 480 579 483 573 475 L566 463 L527 463 L520 475 C514 483 503 480 503 472 Z"
        />
        <circle id="pad-right-stick-1" cx="534" cy="454" r="5" />
        <circle id="pad-right-stick-2" cx="559" cy="454" r="5" />
      </g>
    </svg>
  );
}
