import { useId } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';

interface BearBaristaIllustrationProps {
  timeline: MotionValue<number>;
  reduceMotion: boolean;
}

const POURING_SUPPORT_ARM = 'M308 246C316 263 309 293 273 305C263 312 247 309 244 298L238 283L271 269Z';
const SERVING_SUPPORT_ARM = 'M308 246C324 252 325 277 309 290C300 299 285 298 284 287L278 272L291 258Z';

export default function BearBaristaIllustration({ timeline, reduceMotion }: BearBaristaIllustrationProps) {
  const illustrationId = useId().replace(/:/g, '');
  const paint = (name: string) => `url(#${illustrationId}-${name})`;
  const characterOpacity = useTransform(timeline, [0, 0.35], [0, 1]);
  const characterY = useTransform(timeline, [0, 0.38, 0.55, 0.7], [22, -3, 1, 0]);
  const characterScale = useTransform(timeline, [0, 0.38, 0.55, 0.7], [0.92, 1.015, 0.995, 1]);
  const pouringRotation = useTransform(timeline, [0, 0.7, 1.02, 2.25, 2.55, 4], [0, 0, 22, 22, 0, 0]);
  const streamOpacity = useTransform(timeline, [0.95, 1.05, 2.18, 2.25], [0, 1, 1, 0]);
  const streamLength = useTransform(timeline, [0.98, 1.2], [0, 1]);
  const coffeeLevel = useTransform(timeline, [1.05, 2.25], [293, 267]);
  const cremaOpacity = useTransform(timeline, [2.25, 2.5], [0, 1]);
  const presentationX = useTransform(timeline, [0, 2.5, 2.8, 4], [-70, -70, -30, -30]);
  const presentationY = useTransform(timeline, [0, 2.5, 2.8, 3.05, 4], [0, 0, -16, -13, -13]);
  const supportingArm = useTransform(timeline, [2.5, 2.8], [POURING_SUPPORT_ARM, SERVING_SUPPORT_ARM]);
  const headRotation = useTransform(timeline, [0, 2.5, 2.85, 3.1, 4], [-3, -3, 3, 0, 0]);
  const blink = useTransform(timeline, [0, 2.72, 2.8, 2.88, 4], [1, 1, 0.08, 1, 1]);
  const steamOpacity = useTransform(timeline, [2.45, 2.7, 3.4, 4], [0, 0.65, 0.4, 0]);
  const steamY = useTransform(timeline, [2.5, 3.4], [8, -15]);
  const heartOpacity = useTransform(timeline, [2.65, 2.85, 3.15, 3.4], [0, 1, 1, 0]);
  const heartY = useTransform(timeline, [2.65, 3.4], [6, -18]);
  const heartScale = useTransform(timeline, [2.65, 2.88, 3.4], [0.6, 1, 1]);

  return (
    <svg viewBox="0 0 480 400" fill="none" className="h-full w-full" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${illustrationId}-fur`} x1="155" y1="107" x2="305" y2="257" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E7BE8B" />
          <stop offset="0.52" stopColor="#D5A169" />
          <stop offset="1" stopColor="#B9804B" />
        </linearGradient>
        <linearGradient id={`${illustrationId}-body`} x1="187" y1="232" x2="290" y2="360" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D6A16A" />
          <stop offset="1" stopColor="#AD7548" />
        </linearGradient>
        <linearGradient id={`${illustrationId}-apron`} x1="183" y1="251" x2="289" y2="347" gradientUnits="userSpaceOnUse">
          <stop stopColor="hsl(var(--ocheto-green-700))" />
          <stop offset="1" stopColor="hsl(var(--ocheto-green-800))" />
        </linearGradient>
        <linearGradient id={`${illustrationId}-ceramic`} x1="236" y1="288" x2="305" y2="333" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFCF3" />
          <stop offset="0.6" stopColor="#F1E7D6" />
          <stop offset="1" stopColor="#D9CBB3" />
        </linearGradient>
        <linearGradient id={`${illustrationId}-pitcher`} x1="152" y1="212" x2="198" y2="258" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FBF5E9" />
          <stop offset="1" stopColor="#D6C7AC" />
        </linearGradient>
        <linearGradient id={`${illustrationId}-coffee`} x1="270" y1="268" x2="270" y2="296" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C79253" />
          <stop offset="0.4" stopColor="#986035" />
          <stop offset="1" stopColor="#583A26" />
        </linearGradient>
        <radialGradient id={`${illustrationId}-muzzle`} cx="0" cy="0" r="1" gradientTransform="translate(229 191) rotate(64) scale(49 65)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FBEDCF" />
          <stop offset="1" stopColor="#EDD0A7" />
        </radialGradient>
        <clipPath id={`${illustrationId}-coffee-surface`}>
          <ellipse cx="270" cy="280" rx="42" ry="11" />
        </clipPath>
      </defs>

      {/* A quiet botanical backdrop keeps the character in the foreground. */}
      <path d="M94 206C77 133 133 55 220 58C303 37 374 110 388 188C405 263 356 349 263 355C177 372 106 296 94 206Z" fill="#E4EAD9" />
      <path d="M104 178C109 127 142 86 188 77" stroke="#F8FAF1" strokeWidth="2" strokeLinecap="round" />
      <path d="M351 284C348 310 323 334 298 340" stroke="#CCD8C2" strokeWidth="2" strokeLinecap="round" />
      <g stroke="#8B9F80" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" opacity="0.65">
        <path d="M95 288C84 266 75 243 72 218" />
        <path d="M84 267C63 268 52 255 52 245C68 245 78 253 84 267Z" />
        <path d="M76 247C88 235 87 222 84 214C73 222 71 235 76 247Z" />
        <path d="M370 152C383 130 393 111 404 88" />
        <path d="M386 126C369 120 367 106 370 98C383 102 388 112 386 126Z" />
        <path d="M396 108C412 112 423 105 427 96C412 92 402 98 396 108Z" />
      </g>
      <g fill="#C8A16A">
        <path d="M106 112L109 122L119 125L109 128L106 138L103 128L93 125L103 122Z" />
        <path d="M368 245L370 252L377 254L370 256L368 263L366 256L359 254L366 252Z" />
        <circle cx="346" cy="86" r="2.5" />
        <circle cx="124" cy="316" r="2" />
      </g>
      <ellipse cx="240" cy="362" rx="116" ry="13" fill="#D4C9B6" opacity="0.35" />
      <ellipse cx="244" cy="360" rx="79" ry="7" fill="#AD9B7D" opacity="0.15" />

      <motion.g
        style={{
          opacity: reduceMotion ? 1 : characterOpacity,
          y: reduceMotion ? 0 : characterY,
          scale: reduceMotion ? 1 : characterScale,
          originX: '240px',
          originY: '360px',
          transformBox: 'view-box',
        }}
      >
        {/* Body, feet and apron. */}
        <path d="M177 240C155 267 151 305 164 334C179 359 290 363 311 336C325 309 317 267 296 242C265 224 206 223 177 240Z" fill={paint('body')} />
        <ellipse cx="194" cy="344" rx="31" ry="17" fill="#B7804E" />
        <ellipse cx="283" cy="344" rx="31" ry="17" fill="#AE7446" />
        <path d="M172 340C182 336 196 337 205 342M266 342C277 336 292 337 302 342" stroke="#E4B37E" strokeWidth="3" strokeLinecap="round" />
        <path d="M195 234L186 274M280 235L290 274" stroke="#2E573D" strokeWidth="12" strokeLinecap="round" />
        <path d="M186 260Q237 251 290 260L307 331Q241 353 169 331Z" fill={paint('apron')} />
        <path d="M186 265Q237 257 290 265" stroke="#72937A" strokeWidth="1.5" opacity="0.6" />
        <path d="M198 304L198 324Q230 335 257 325L257 304" stroke="#7F9C80" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.6" />
        <circle cx="190" cy="267" r="4" fill="#DAB985" />
        <circle cx="286" cy="267" r="4" fill="#DAB985" />
        <g transform="translate(213 273) scale(.48)" fill="#EAEEDB">
          <circle cx="10" cy="10" r="9" />
          <circle cx="46" cy="10" r="9" />
          <path d="M7 15Q28 5 49 15Q56 30 48 43Q28 55 9 43Q1 31 7 15Z" />
          <ellipse cx="28" cy="31" rx="12" ry="11" fill="#3B6547" />
          <path d="M22 25Q28 21 34 25Q32 31 28 31Q24 31 22 25Z" />
        </g>

        {/* The pouring hand and pitcher share a pivot so the grip stays attached. */}
        <path d="M177 242C153 236 130 227 105 228C87 226 76 235 81 248C88 265 139 273 177 261Z" fill={paint('fur')} />
        <g transform="translate(-85 0)">
          <motion.g style={{ rotate: reduceMotion ? 0 : pouringRotation, originX: '181px', originY: '257px', transformBox: 'view-box' }}>
            <path d="M152 226C130 212 123 229 130 244C136 255 148 251 156 245" stroke="#C6B69D" strokeWidth="10" />
            <path d="M152 226C130 212 123 229 130 244C136 255 148 251 156 245" stroke="#F6EDDA" strokeWidth="6" />
            <path d="M151 211Q171 207 191 212L199 213L217 204L210 221L199 224L196 253Q179 264 154 255Z" fill={paint('pitcher')} />
            <path d="M157 218L161 250" stroke="#FFFDF5" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
            <ellipse cx="172" cy="212" rx="21" ry="5" fill="#B5A287" />
            <ellipse cx="173" cy="212" rx="16" ry="3.5" fill="#71492C" />
            <path d="M193 215L212 207" stroke="#FFF9EB" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M146 250C145 239 154 233 162 237C170 241 169 255 160 259C153 262 147 257 146 250Z" fill="#D9AA75" />
            <path d="M149 242L155 246M147 249L153 252" stroke="#B98552" strokeWidth="1.6" strokeLinecap="round" />
          </motion.g>
        </g>

        {/* Round ears and the familiar Ocheto muzzle. */}
        <motion.g style={{ rotate: reduceMotion ? 0 : headRotation, originX: '237px', originY: '238px', transformBox: 'view-box' }}>
          <circle cx="164" cy="114" r="35" fill={paint('fur')} />
          <circle cx="307" cy="112" r="34" fill={paint('fur')} />
          <circle cx="164" cy="114" r="21" fill="#BA8454" />
          <circle cx="307" cy="112" r="20" fill="#BA8454" />
          <circle cx="164" cy="115" r="15" fill="#D7A87C" />
          <circle cx="307" cy="113" r="14" fill="#D7A87C" />
          <path d="M153 128C166 104 193 100 218 104C231 99 252 99 270 104C298 100 321 116 324 145C333 163 333 195 316 218C302 242 274 252 240 253C205 254 174 244 157 223C138 201 137 169 145 147Z" fill={paint('fur')} />
          <path d="M163 145C173 119 195 115 214 116" stroke="#F4D8AE" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
          <path d="M205 111Q224 98 241 109Q249 115 253 122Q236 115 226 119" fill="#E4B581" />
          <ellipse cx="177" cy="199" rx="13" ry="8" fill="#C87861" opacity="0.33" />
          <ellipse cx="299" cy="197" rx="13" ry="8" fill="#C87861" opacity="0.33" />
          <path d="M189 152Q199 146 207 152M265 151Q275 145 283 151" stroke="#9A643F" strokeWidth="3" strokeLinecap="round" />
          <motion.g style={{ scaleY: reduceMotion ? 1 : blink, originX: '236px', originY: '170px', transformBox: 'view-box' }}>
            <ellipse cx="199" cy="171" rx="6.5" ry="9" fill="#382A21" />
            <ellipse cx="275" cy="169" rx="6.5" ry="9" fill="#382A21" />
            <circle cx="201" cy="168" r="2" fill="#FFF7E7" />
            <circle cx="277" cy="166" r="2" fill="#FFF7E7" />
          </motion.g>
          <ellipse cx="238" cy="208" rx="41" ry="32" fill={paint('muzzle')} />
          <path d="M225 192Q238 185 251 192Q248 204 238 205Q228 203 225 192Z" fill="#493225" />
          <path d="M231 193Q237 190 244 193" stroke="#8C634A" strokeWidth="2" strokeLinecap="round" />
          <path d="M238 204V213M222 213Q227 225 238 215Q250 225 255 212" stroke="#68452F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M233 224Q239 228 246 224" stroke="#D7AF83" strokeWidth="2" strokeLinecap="round" />
        </motion.g>

        <motion.path
          d="M150 222C160 237 195 249 199 278"
          stroke="#9B6335"
          strokeWidth="4.5"
          strokeLinecap="round"
          style={{ opacity: reduceMotion ? 0 : streamOpacity, pathLength: streamLength }}
        />
        <motion.path
          d="M149 223C159 238 194 250 198 277"
          stroke="#D9A262"
          strokeWidth="1.5"
          strokeLinecap="round"
          style={{ opacity: reduceMotion ? 0 : streamOpacity, pathLength: streamLength }}
        />

        {/* Arm, cup and saucer rise together when the coffee is ready. */}
        <motion.path d={reduceMotion ? SERVING_SUPPORT_ARM : supportingArm} fill={paint('body')} />
        <motion.g style={{ x: reduceMotion ? -30 : presentationX, y: reduceMotion ? -13 : presentationY }}>
          <ellipse cx="270" cy="340" rx="61" ry="8" fill="#B1A48D" opacity="0.3" />
          <ellipse cx="270" cy="336" rx="63" ry="9" fill="#E2D6C0" />
          <ellipse cx="270" cy="333" rx="61" ry="7" fill="#FCF6E9" />
          <path d="M309 290C334 279 345 296 334 312C329 320 319 323 305 319" stroke="#D4C4A9" strokeWidth="10" />
          <path d="M309 290C334 279 345 296 334 312C329 320 319 323 305 319" stroke="#F4EAD7" strokeWidth="6" />
          <path d="M224 280L231 314Q235 332 253 332H286Q302 332 308 314L316 280Z" fill={paint('ceramic')} />
          <path d="M235 296L240 312Q242 320 250 321" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
          <ellipse cx="270" cy="280" rx="46" ry="14" fill="#D5C6AB" />
          <ellipse cx="270" cy="280" rx="42" ry="11" fill="#F5ECDA" />
          <g clipPath={paint('coffee-surface')}>
            <motion.rect x="226" y={reduceMotion ? 267 : coffeeLevel} width="88" height="30" fill={paint('coffee')} />
            <motion.g style={{ opacity: reduceMotion ? 1 : cremaOpacity }}>
              <ellipse cx="270" cy="280" rx="38" ry="8" stroke="#D7AB6E" strokeWidth="1.3" />
              <path d="M256 279Q264 273 270 280Q277 272 284 279Q278 285 270 287Q262 285 256 279Z" fill="#EED4A7" opacity="0.9" />
            </motion.g>
          </g>
          <ellipse cx="270" cy="280" rx="45" ry="13" stroke="#FFFAEE" strokeWidth="2.5" />
          <path d="M258 303Q270 309 282 303" stroke="#8A9B77" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M265 299L270 304L275 299" stroke="#8A9B77" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M322 296C324 286 335 287 338 296C341 305 333 314 325 310C320 307 320 301 322 296Z" fill="#D1A16C" />
          <path d="M327 294L331 298M324 300L329 304" stroke="#AD794D" strokeWidth="1.6" strokeLinecap="round" />

          <motion.g
            stroke="#8D9C7C"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{ opacity: reduceMotion ? 0.45 : steamOpacity, y: reduceMotion ? -5 : steamY }}
          >
            <path d="M251 264C243 252 259 249 253 237C250 230 249 227 253 221" />
            <path d="M273 258C266 249 282 243 275 232" />
            <path d="M292 263C286 255 298 250 294 243" />
          </motion.g>
        </motion.g>

        <motion.g
          style={{
            opacity: reduceMotion ? 1 : heartOpacity,
            y: reduceMotion ? -8 : heartY,
            scale: reduceMotion ? 1 : heartScale,
            originX: '347px',
            originY: '198px',
            transformBox: 'view-box',
          }}
        >
          <path d="M347 210C341 206 331 199 333 192C336 182 345 187 347 191C351 183 359 184 362 191C365 199 354 207 347 210Z" fill="#B87E64" />
          <path d="M337 193Q337 189 340 190" stroke="#E4B7A0" strokeWidth="2" strokeLinecap="round" />
        </motion.g>
      </motion.g>
    </svg>
  );
}
