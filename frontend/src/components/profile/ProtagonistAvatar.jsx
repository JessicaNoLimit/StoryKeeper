import { avatarPalette } from '../../data/profile-options.js';

function getSkinColor(value) {
  return avatarPalette.skinTone[value] || avatarPalette.skinTone.clara;
}

function getHairColor(value) {
  return avatarPalette.hairColor[value] || avatarPalette.hairColor.castano;
}

function getEyeColor(value) {
  return avatarPalette.eyeColor[value] || avatarPalette.eyeColor.marron;
}

function getClothingColor(value) {
  return (
    avatarPalette.clothingStyle[value] || avatarPalette.clothingStyle.casual
  );
}

function HairShape({ style, hairColor }) {
  const shared = { fill: hairColor };

  if (style === 'rapado') {
    return <circle cx="160" cy="108" r="50" fill={hairColor} opacity="0.55" />;
  }

  if (style === 'recogido') {
    return (
      <>
        <path
          d="M112 112c8-36 36-56 48-56s40 20 48 56c-10 8-26 12-48 12s-38-4-48-12Z"
          {...shared}
        />
        <circle cx="220" cy="74" r="22" fill={hairColor} />
        <path
          d="M112 116c-12 20-10 52 0 78 10 24 18 36 22 40"
          fill="none"
          stroke={hairColor}
          strokeLinecap="round"
          strokeWidth="28"
        />
        <path
          d="M208 116c12 20 10 52 0 78-10 24-18 36-22 40"
          fill="none"
          stroke={hairColor}
          strokeLinecap="round"
          strokeWidth="28"
        />
      </>
    );
  }

  if (style === 'rizado') {
    return (
      <>
        <path
          d="M104 116c0-36 25-64 56-64s56 28 56 64c0 16-4 28-10 38H114c-6-10-10-22-10-38Z"
          {...shared}
        />
        {[92, 114, 136, 184, 206, 228].map((cx, index) => (
          <circle
            key={cx}
            cx={cx}
            cy={index < 3 ? 100 : 112}
            r="14"
            fill={hairColor}
          />
        ))}
      </>
    );
  }

  if (style === 'largo') {
    return (
      <>
        <path
          d="M100 116c0-36 28-68 60-68s60 32 60 68c0 18-4 32-10 46H110c-6-14-10-28-10-46Z"
          {...shared}
        />
        <path
          d="M104 126c-14 22-18 58-12 98 4 24 10 42 18 56h16c-8-16-11-34-11-56 0-36 10-64 23-84l-34-14Z"
          fill={hairColor}
        />
        <path
          d="M216 126c14 22 18 58 12 98-4 24-10 42-18 56h-16c8-16 11-34 11-56 0-36-10-64-23-84l34-14Z"
          fill={hairColor}
        />
      </>
    );
  }

  if (style === 'media_melena') {
    return (
      <>
        <path
          d="M102 114c4-32 28-58 58-58s54 22 58 58c-10 8-28 14-58 14s-48-6-58-14Z"
          {...shared}
        />
        <path
          d="M100 122c-10 14-14 34-14 60 0 26 7 50 18 72h18c-10-18-15-40-15-66 0-28 6-48 17-60h-24Z"
          fill={hairColor}
        />
        <path
          d="M220 122c10 14 14 34 14 60 0 26-7 50-18 72h-18c10-18 15-40 15-66 0-28-6-48-17-60h24Z"
          fill={hairColor}
        />
      </>
    );
  }

  return (
    <path
      d="M102 114c6-36 28-62 58-62s52 20 58 62c-8 6-22 12-58 12s-50-6-58-12Z"
      {...shared}
    />
  );
}

export function ProtagonistAvatar({
  displayName,
  protagonistName,
  skinTone,
  hairStyle,
  hairColor,
  eyeColor,
  clothingStyle,
}) {
  const skinColor = getSkinColor(skinTone);
  const hairShade = getHairColor(hairColor);
  const irisColor = getEyeColor(eyeColor);
  const clothingColor = getClothingColor(clothingStyle);
  const initials = (protagonistName || displayName || 'SK')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="rounded-[2rem] border border-amber-400/15 bg-slate-950/80 p-5 shadow-2xl shadow-slate-950/35">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.4em] text-amber-300">
          Avatar
        </p>
        <h2 className="text-xl font-semibold text-white">
          {protagonistName || displayName || 'Tu protagonista'}
        </h2>
        <p className="text-sm leading-6 text-slate-300">
          La vista previa se actualiza al cambiar tu piel, pelo, ojos y ropa.
        </p>
      </div>

      <div className="mt-5 rounded-[1.75rem] border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 p-4">
        <svg
          viewBox="0 0 320 340"
          className="h-full w-full"
          role="img"
          aria-label={`Avatar del protagonista ${protagonistName || displayName || ''}`.trim()}
        >
          <defs>
            <radialGradient id="avatarGlow" cx="50%" cy="35%" r="60%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="160" cy="150" r="132" fill="url(#avatarGlow)" />
          <circle cx="160" cy="130" r="54" fill={skinColor} />
          <ellipse cx="160" cy="260" rx="76" ry="68" fill={clothingColor} />
          <path
            d="M92 214c18 14 40 22 68 22s50-8 68-22c12 18 14 46 12 70H80c-2-24 0-52 12-70Z"
            fill={clothingColor}
          />
          <path
            d="M122 188c12 10 24 16 38 16s26-6 38-16"
            fill="none"
            stroke="#f8fafc"
            strokeLinecap="round"
            strokeWidth="4"
            opacity="0.2"
          />
          <circle cx="134" cy="132" r="7" fill={irisColor} />
          <circle cx="186" cy="132" r="7" fill={irisColor} />
          <circle cx="134" cy="132" r="2.5" fill="#020617" />
          <circle cx="186" cy="132" r="2.5" fill="#020617" />
          <path
            d="M148 160c7 5 17 5 24 0"
            fill="none"
            stroke="#3f2a1c"
            strokeLinecap="round"
            strokeWidth="4"
          />
          <HairShape style={hairStyle} hairColor={hairShade} />
          <path
            d="M108 124c6 10 12 18 18 24"
            fill="none"
            stroke={hairShade}
            strokeLinecap="round"
            strokeWidth="12"
            opacity="0.45"
          />
          <path
            d="M212 124c-6 10-12 18-18 24"
            fill="none"
            stroke={hairShade}
            strokeLinecap="round"
            strokeWidth="12"
            opacity="0.45"
          />
          <path
            d="M116 214c10 6 26 10 44 10s34-4 44-10"
            fill="none"
            stroke="#f8fafc"
            strokeLinecap="round"
            strokeWidth="4"
            opacity="0.18"
          />
          <text
            x="160"
            y="314"
            textAnchor="middle"
            className="fill-slate-100 text-[18px] font-semibold"
          >
            {initials}
          </text>
        </svg>
      </div>
    </div>
  );
}
