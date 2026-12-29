import type { ArtworkVariant } from '../types';

interface JewelleryArtworkProps {
  variant: ArtworkVariant;
  label?: string;
}

export function JewelleryArtwork({ variant, label }: JewelleryArtworkProps) {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center bg-[#F3EFE7] px-4 text-center"
      role="img"
      aria-label={label ?? 'Jewellery illustration'}
    >
      {variant === 'ring-band' && (
        <svg
          viewBox="0 0 240 240"
          className="h-4/5 w-4/5"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="goldBandMain" x1="40" y1="60" x2="200" y2="190" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D7BE8B" />
              <stop offset="45%" stopColor="#B38D52" />
              <stop offset="80%" stopColor="#8E6C39" />
              <stop offset="100%" stopColor="#CBB07A" />
            </linearGradient>
            <linearGradient id="goldBandInner" x1="120" y1="82" x2="120" y2="165" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7C5D30" />
              <stop offset="50%" stopColor="#BFA06B" />
              <stop offset="100%" stopColor="#E6D5B3" />
            </linearGradient>
            <radialGradient id="pearlShine" cx="40%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#F4EFE6" />
              <stop offset="100%" stopColor="#D9CEBB" />
            </radialGradient>
            <radialGradient id="softShadowRing" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#786A55" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#786A55" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="120" cy="182" rx="68" ry="12" fill="url(#softShadowRing)" />
          {/* Back inner band */}
          <ellipse
            cx="120"
            cy="124"
            rx="62"
            ry="32"
            stroke="url(#goldBandInner)"
            strokeWidth="12"
          />
          {/* Outer filigree ring */}
          <path
            d="M52 124C52 146 82.4 164 120 164C157.6 164 188 146 188 124V136C188 158 157.6 176 120 176C82.4 176 52 158 52 136V124Z"
            fill="url(#goldBandMain)"
          />
          {/* Subtle beaded engraving along front band */}
          <g fill="#F6E8C8" opacity="0.85">
            <circle cx="72" cy="151" r="2.2" />
            <circle cx="84" cy="157" r="2.3" />
            <circle cx="97" cy="161" r="2.4" />
            <circle cx="110" cy="163" r="2.4" />
            <circle cx="130" cy="163" r="2.4" />
            <circle cx="143" cy="161" r="2.4" />
            <circle cx="156" cy="157" r="2.3" />
            <circle cx="168" cy="151" r="2.2" />
          </g>
          {/* Delicate engraved vine */}
          <path
            d="M62 141C80 156 100 161 120 161C140 161 160 156 178 141"
            stroke="#7A5B2E"
            strokeWidth="1.2"
            strokeOpacity="0.5"
          />
          {/* Center pearl setting */}
          <circle cx="120" cy="161" r="8.5" fill="url(#goldBandMain)" stroke="#8A6938" strokeWidth="1" />
          <circle cx="120" cy="161" r="5.5" fill="url(#pearlShine)" />
          <circle cx="107" cy="160" r="3.4" fill="url(#pearlShine)" />
          <circle cx="133" cy="160" r="3.4" fill="url(#pearlShine)" />
        </svg>
      )}

      {variant === 'gold-kada' && (
        <svg
          viewBox="0 0 240 240"
          className="h-4/5 w-4/5"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="kadaFront" x1="36" y1="80" x2="204" y2="178" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#DFC693" />
              <stop offset="35%" stopColor="#B89356" />
              <stop offset="70%" stopColor="#8A6837" />
              <stop offset="100%" stopColor="#D1B57D" />
            </linearGradient>
            <linearGradient id="kadaInside" x1="120" y1="68" x2="120" y2="148" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#77582A" />
              <stop offset="55%" stopColor="#B7955D" />
              <stop offset="100%" stopColor="#EADAB8" />
            </linearGradient>
            <radialGradient id="softShadowKada" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#786A55" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#786A55" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="120" cy="186" rx="82" ry="14" fill="url(#softShadowKada)" />
          {/* Inner rear wall */}
          <path
            d="M42 115C42 89 76.9 68 120 68C163.1 68 198 89 198 115V131C198 105 163.1 84 120 84C76.9 84 42 105 42 131V115Z"
            fill="url(#kadaInside)"
          />
          {/* Top chamfer rim */}
          <ellipse
            cx="120"
            cy="115"
            rx="78"
            ry="44"
            stroke="#DFC796"
            strokeWidth="6"
          />
          {/* Front sculpted kada body */}
          <path
            d="M39 115C39 139.3 75.3 159 120 159C164.7 159 201 139.3 201 115V139C201 163.3 164.7 183 120 183C75.3 183 39 163.3 39 139V115Z"
            fill="url(#kadaFront)"
          />
          {/* Fine textured ridge lines */}
          <path
            d="M45 130C57 150 86 164 120 164C154 164 183 150 195 130"
            stroke="#F6E9CB"
            strokeWidth="1.2"
            strokeOpacity="0.6"
          />
          <path
            d="M45 144C57 164 86 178 120 178C154 178 183 164 195 144"
            stroke="#6C4E24"
            strokeWidth="1.2"
            strokeOpacity="0.42"
          />
          {/* Hammered geometric motif */}
          <g fill="#F4E5C2" opacity="0.72">
            {[-48, -32, -16, 0, 16, 32, 48].map((offset) => {
              const y = 171 - Math.abs(offset) * 0.22;
              return (
                <path
                  key={offset}
                  d={`M${120 + offset} ${y - 4.5} L${120 + offset + 3.8} ${y} L${120 + offset} ${y + 4.5} L${120 + offset - 3.8} ${y} Z`}
                />
              );
            })}
          </g>
          {/* Side clasp seam */}
          <line x1="189" y1="125" x2="189" y2="148" stroke="#6E5128" strokeWidth="1.4" strokeOpacity="0.45" />
          <circle cx="184" cy="137" r="2.1" fill="#F5E6C4" />
        </svg>
      )}

      {(variant === 'earrings' ||
        variant === 'necklace' ||
        variant === 'ring' ||
        variant === 'bracelet') && (
        <svg
          viewBox="0 0 120 120"
          className="h-24 w-24 text-[#9A7B4F]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {variant === 'earrings' && (
            <>
              <circle cx="42" cy="36" r="6" stroke="currentColor" strokeWidth="1.6" />
              <path d="M30 62C30 48 54 48 54 62L48 80H36L30 62Z" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="42" cy="86" r="2.5" fill="currentColor" />
              <circle cx="78" cy="36" r="6" stroke="currentColor" strokeWidth="1.6" />
              <path d="M66 62C66 48 90 48 90 62L84 80H72L66 62Z" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="78" cy="86" r="2.5" fill="currentColor" />
            </>
          )}
          {variant === 'necklace' && (
            <>
              <path d="M24 30C24 68 96 68 96 30" stroke="currentColor" strokeWidth="1.6" />
              <path d="M32 34C32 62 88 62 88 34" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
              <circle cx="60" cy="70" r="9" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="60" cy="86" r="2.5" fill="currentColor" />
            </>
          )}
          {variant === 'ring' && (
            <>
              <circle cx="60" cy="68" r="24" stroke="currentColor" strokeWidth="2" />
              <path d="M52 40L60 30L68 40L60 48L52 40Z" stroke="currentColor" strokeWidth="1.6" />
            </>
          )}
          {variant === 'bracelet' && (
            <>
              <ellipse cx="60" cy="62" rx="34" ry="20" stroke="currentColor" strokeWidth="2" />
              <circle cx="48" cy="78" r="4" fill="currentColor" />
              <circle cx="72" cy="78" r="4" fill="currentColor" />
            </>
          )}
        </svg>
      )}
    </div>
  );
}
