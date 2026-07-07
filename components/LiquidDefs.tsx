export default function LiquidDefs() {
  return (
    <svg className="liquid-defs" aria-hidden="true" focusable="false">
      <defs>
        <filter id="liquid-sheen" x="-40%" y="-40%" width="180%" height="180%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.011 0.024"
            numOctaves="2"
            seed="7"
            result="n"
          >
            <animate
              attributeName="baseFrequency"
              dur="18s"
              values="0.011 0.024;0.015 0.019;0.011 0.024"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale="30"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="liquid-text" x="-12%" y="-30%" width="124%" height="160%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.006 0.018"
            numOctaves="2"
            seed="11"
            result="t"
          >
            <animate
              attributeName="baseFrequency"
              dur="9s"
              values="0.006 0.018;0.009 0.013;0.006 0.018"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap
            in="SourceGraphic"
            in2="t"
            scale="9"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id="liquid-edge" x="-8%" y="-8%" width="116%" height="116%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.016 0.04"
            numOctaves="1"
            seed="3"
            result="e"
          >
            <animate
              attributeName="seed"
              dur="10s"
              values="3;4;5;6;5;4;3"
              repeatCount="indefinite"
              calcMode="discrete"
            />
          </feTurbulence>
          <feDisplacementMap
            in="SourceGraphic"
            in2="e"
            scale="5"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
