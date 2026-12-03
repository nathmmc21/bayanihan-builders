import React, { useEffect, useState } from 'react';
import { BOARD_SPACES } from '../data/boardSpaces';
import { BoardSpace, GameState, SpaceType } from '../types/game';

interface ExactBayanihanBoardProps {
  game: GameState;
  highlightSpaceId: number | null;
  pendingCardPick: 'question' | 'mystery' | null;
  questionCardsRemaining: number;
  mysteryCardsRemaining: number;
  moveAnimation: PawnMoveAnimation | null;
  isMoving: boolean;
  onSelectSpace: (space: BoardSpace) => void;
  onPickCard: (deck: 'question' | 'mystery') => void;
  onOpenBuilder: (playerIdx: number) => void;
  onMoveComplete: (moveId: number) => void;
}

export interface PawnMoveAnimation {
  id: number;
  player: number;
  from: number;
  path: number[];
  finalPosition: number;
  rolledPosition: number;
  die: number;
  remoteVisual?: boolean;
}

const MOVE_STEP_MS = 145;

const PixelTileIconSvg: React.FC<{ type: SpaceType }> = ({ type }) => {
  switch (type) {
    case 'money':
      return (
        <g transform="translate(-26, -24) scale(1.62)">
          <polygon points="7,6 15,3 24,7 26,9 21,25 12,22 5,24 3,12" fill="#14100c" />
          <polygon points="5,11 14,5 17,7 10,20 4,21" fill="#e8c352" stroke="#14100c" strokeWidth="1.2" />
          <polygon points="15,5 24,9 19,23 11,20" fill="#f7e282" stroke="#14100c" strokeWidth="1.2" />
          <polygon points="4,21 11,20 19,23 20,25 11,22 5,23" fill="#b5862a" stroke="#14100c" strokeWidth="1" />
          <line x1="15" y1="5" x2="11" y2="20" stroke="#7c5617" strokeWidth="1.2" />
          <line x1="8" y1="12" x2="13" y2="9.5" stroke="#8c631c" strokeWidth="1" />
          <line x1="7" y1="15" x2="12" y2="12.5" stroke="#8c631c" strokeWidth="1" />
          <line x1="6.5" y1="18" x2="11" y2="15.5" stroke="#8c631c" strokeWidth="1" />
          <line x1="16" y1="9.5" x2="22" y2="12" stroke="#8c631c" strokeWidth="1" />
          <line x1="15" y1="12.5" x2="21" y2="15" stroke="#8c631c" strokeWidth="1" />
          <line x1="14" y1="15.5" x2="20" y2="18" stroke="#8c631c" strokeWidth="1" />
          <line x1="13" y1="18.5" x2="18.5" y2="20.5" stroke="#8c631c" strokeWidth="1" />
        </g>
      );
    case 'question':
      return (
        <g transform="translate(-26, -26) scale(1.62)">
          <polygon points="16,2 29,9 16,16 3,9" fill="#f7ec63" stroke="#1a140f" strokeWidth="1.3" strokeLinejoin="miter" />
          <polygon points="3,9 16,16 16,30 3,23" fill="#e5b92c" stroke="#1a140f" strokeWidth="1.3" strokeLinejoin="miter" />
          <polygon points="29,9 16,16 16,30 29,23" fill="#df7b24" stroke="#1a140f" strokeWidth="1.3" strokeLinejoin="miter" />
          <polygon points="29,9 22,12.8 22,20 29,16.5" fill="#64a3cc" opacity="0.85" />
          <polygon points="16,2 23,5.8 16,9.5 9,5.8" fill="#fef9c3" opacity="0.6" />
          <text x="16" y="11.5" textAnchor="middle" fill="#b45309" fontSize="8" fontWeight="900" fontFamily="monospace">?</text>
          <text x="9.5" y="23.5" textAnchor="middle" fill="#ffffff" stroke="#5c330a" strokeWidth="0.6" fontSize="11" fontWeight="900" fontFamily="monospace">?</text>
          <text x="22.5" y="23.5" textAnchor="middle" fill="#ffffff" stroke="#1e3a5f" strokeWidth="0.6" fontSize="11" fontWeight="900" fontFamily="monospace">?</text>
        </g>
      );
    case 'mystery':
      return (
        <g transform="translate(-26, -26) scale(1.62)" shapeRendering="crispEdges">
          <rect x="13" y="3" width="10" height="2.5" fill="#0f0c09" />
          <rect x="10.5" y="5" width="3" height="2.5" fill="#0f0c09" />
          <rect x="22.5" y="5" width="3" height="2.5" fill="#0f0c09" />
          <rect x="8.5" y="7" width="2.5" height="9" fill="#0f0c09" />
          <rect x="25" y="7" width="2.5" height="9" fill="#0f0c09" />
          <rect x="10.5" y="15.5" width="3" height="2.5" fill="#0f0c09" />
          <rect x="22.5" y="15.5" width="3" height="2.5" fill="#0f0c09" />
          <rect x="13" y="17.5" width="10" height="2.5" fill="#0f0c09" />
          <rect x="13" y="5.5" width="8" height="1.5" fill="#29231d" opacity="0.7" />
          <rect x="11" y="7.5" width="1.5" height="7" fill="#29231d" opacity="0.7" />
          <rect x="8.5" y="17.5" width="4" height="4" fill="#0f0c09" />
          <rect x="6.5" y="19.5" width="4" height="4" fill="#0f0c09" />
          <rect x="4.5" y="21.5" width="4" height="4" fill="#0f0c09" />
          <rect x="2.5" y="23.5" width="4" height="4" fill="#0f0c09" />
        </g>
      );
    case 'stay':
    case 'step_forward':
      return (
        <g transform="translate(-26, -28) scale(1.7)" shapeRendering="crispEdges">
          <rect x="8" y="28" width="9" height="2.5" fill="#8b6527" stroke="#2c1d0c" strokeWidth="0.6" />
          <rect x="10" y="26" width="5" height="2.2" fill="#b3883a" />
          <rect x="11.5" y="5" width="2.4" height="21.5" fill="#c79b47" />
          <rect x="13.2" y="5" width="1" height="21.5" fill="#7d591f" />
          <rect x="10.8" y="3" width="3.8" height="2.5" fill="#e5be67" />
          <rect x="14" y="8" width="6" height="3" fill="#99291e" />
          <rect x="14" y="11" width="9" height="3" fill="#b03327" />
          <rect x="14" y="14" width="11" height="2.5" fill="#7f1d1d" />
          <rect x="14" y="16.5" width="6" height="2" fill="#631717" />
        </g>
      );
    case 'refund':
    case 'donate':
    case 'jackpot':
      return (
        <g transform="translate(-26, -26) scale(1.62)" shapeRendering="crispEdges">
          <polygon points="7,12 11,4 16,11" fill="#5fb548" stroke="#182b12" strokeWidth="1.2" />
          <polygon points="15,11 21,3 25,11" fill="#8fd669" stroke="#182b12" strokeWidth="1.2" />
          <polygon points="11,11 16,2 20,11" fill="#a8e87c" stroke="#182b12" strokeWidth="1.2" />
          <rect x="9.5" y="10.5" width="13" height="3" rx="1" fill="#c48a39" stroke="#14100c" strokeWidth="1.2" />
          <path d="M7 16 C5 21 7 29 16 29 C25 29 27 21 25 16 L22 13 L10 13 Z" fill="#e6bc70" stroke="#14100c" strokeWidth="1.5" />
          <path d="M9 17 C8 21 9 25 12 26" stroke="#f7dfa8" strokeWidth="1.5" fill="none" />
          <text x="16" y="24.5" textAnchor="middle" fill="#14100c" fontSize="11.5" fontWeight="900" fontFamily="monospace">$</text>
        </g>
      );
    default:
      return null;
  }
};

const CornerArtworkSvg: React.FC<{ type: SpaceType }> = ({ type }) => {
  switch (type) {
    case 'go':
      return (
        <g>
          <rect x="0" y="0" width="128" height="128" fill="#694d36" />
          <polygon
            points="64,10 78,36 108,16 95,48 122,64 93,78 108,112 76,95 62,120 48,93 18,110 34,78 6,62 36,48 18,16 50,34"
            fill="#ffffff"
            stroke="#120d09"
            strokeWidth="5"
            strokeLinejoin="miter"
          />
          <g transform="translate(64, 68) rotate(-28)">
            <text x="2" y="14" textAnchor="middle" fill="#6e160c" fontFamily="monospace" fontWeight="900" fontSize="44" letterSpacing="-2">GO</text>
            <text x="0" y="12" textAnchor="middle" fill="#c93618" stroke="#1a0d08" strokeWidth="2.5" fontFamily="monospace" fontWeight="900" fontSize="44" letterSpacing="-2">GO</text>
            <rect x="-24" y="-12" width="5" height="5" fill="#fde047" opacity="0.7" />
            <rect x="10" y="-12" width="5" height="5" fill="#fde047" opacity="0.7" />
          </g>
        </g>
      );
    case 'home':
      return (
        <g>
          <rect x="0" y="0" width="128" height="128" fill="#694d36" />
          <g transform="translate(64, 66) rotate(42)">
            <path d="M0 44 C0 44 -30 12 -30 -10 C-30 -28 -16.5 -42 0 -42 C16.5 -42 30 -28 30 -10 C30 12 0 44 0 44 Z" fill="#c9352b" stroke="#140e0a" strokeWidth="4.5" />
            <path d="M-19 -14 C-19 -24 -10 -33 0 -33" stroke="#eb685d" strokeWidth="4" strokeLinecap="square" fill="none" />
            <circle cx="0" cy="-10" r="12" fill="#ffffff" stroke="#140e0a" strokeWidth="4" />
          </g>
          <text x="93" y="34" textAnchor="middle" fill="#140e0a" fontFamily="Georgia, serif" fontSize="20" letterSpacing="1" transform="rotate(42 93 34)">Your</text>
          <text x="34" y="104" textAnchor="middle" fill="#140e0a" fontFamily="Georgia, serif" fontSize="20" letterSpacing="1" transform="rotate(42 34 104)">Home</text>
        </g>
      );
    case 'bayanihan': {
      const rayColors = [
        '#2b4c9b', '#4d3a99', '#8a3594', '#c9387a',
        '#e34b4b', '#f28b30', '#f7d147', '#fff2a6',
        '#f28b30', '#c9387a', '#633ea6', '#3359b8',
        '#6999d6', '#304fa3', '#523b9e', '#9c368e',
      ];
      return (
        <g>
          <defs>
            <clipPath id="bayanihanCornerClip">
              <rect x="0" y="0" width="128" height="128" />
            </clipPath>
          </defs>
          <g clipPath="url(#bayanihanCornerClip)">
            {rayColors.map((col, idx) => {
              const a1 = (idx * 360) / rayColors.length;
              const a2 = ((idx + 1) * 360) / rayColors.length;
              const rad = (deg: number) => (deg * Math.PI) / 180;
              return (
                <polygon
                  key={idx}
                  points={`64,64 ${64 + Math.cos(rad(a1)) * 110},${64 + Math.sin(rad(a1)) * 110} ${64 + Math.cos(rad(a2)) * 110},${64 + Math.sin(rad(a2)) * 110}`}
                  fill={col}
                />
              );
            })}
          </g>
          <polygon points="64,10 79,43 116,45 87,68 96,105 64,84 32,105 41,68 12,45 49,43" fill="#2c5ce6" stroke="#120d09" strokeWidth="4.5" strokeLinejoin="miter" />
          <polygon points="64,20 76,47 104,49 82,67 89,94 64,77 39,94 46,67 24,49 52,47" fill="#e0468f" stroke="#2a1659" strokeWidth="3" />
          <polygon points="64,31 73,51 94,53 77,67 82,86 64,74 46,86 51,67 34,53 55,51" fill="#fde047" stroke="#c27803" strokeWidth="2" />
          <polygon points="64,44 69,56 81,57 72,65 75,76 64,69 53,76 56,65 47,57 59,56" fill="#ffffff" />
        </g>
      );
    }
    case 'go_back_home':
      return (
        <g>
          <rect x="0" y="0" width="128" height="128" fill="#694d36" />
          <circle cx="66" cy="64" r="24" fill="#1b1917" stroke="#0c0a09" strokeWidth="3" />
          <rect x="53" y="49" width="7" height="7" fill="#57534e" />
          <rect x="61" y="45" width="5" height="5" fill="#78716c" />
          <rect x="38" y="54" width="12" height="10" fill="#292524" stroke="#0c0a09" strokeWidth="2" transform="rotate(-15 44 59)" />
          <path d="M40 58 Q26 52 24 68" stroke="#a8a29e" strokeWidth="3.5" fill="none" />
          <circle cx="24" cy="68" r="4.5" fill="#f97316" />
          <circle cx="24" cy="68" r="2" fill="#fef08a" />
          <rect x="16" y="61" width="3" height="3" fill="#facc15" />
          <rect x="29" y="74" width="3" height="3" fill="#facc15" />
          <text x="36" y="95" textAnchor="middle" fill="#140e0a" fontFamily="Georgia, serif" fontSize="17" letterSpacing="1" transform="rotate(-135 36 95)">Go Back</text>
          <text x="96" y="34" textAnchor="middle" fill="#140e0a" fontFamily="Georgia, serif" fontSize="19" letterSpacing="1" transform="rotate(-135 96 34)">Home!</text>
        </g>
      );
    default:
      return null;
  }
};

export const ExactBayanihanBoard: React.FC<ExactBayanihanBoardProps> = ({
  game,
  highlightSpaceId,
  pendingCardPick,
  questionCardsRemaining,
  mysteryCardsRemaining,
  moveAnimation,
  isMoving,
  onSelectSpace,
  onPickCard,
  onOpenBuilder,
  onMoveComplete,
}) => {
  const C = 128;
  const W = (1000 - C * 2) / 9;
  const [visualPositions, setVisualPositions] = useState<number[] | null>(null);

  useEffect(() => {
    if (!moveAnimation) {
      setVisualPositions(null);
      return;
    }

    let cancelled = false;
    let timer = 0;
    let pathIndex = 0;
    const startPositions = game.players.map((player) => player.position);
    startPositions[moveAnimation.player] = moveAnimation.from;
    setVisualPositions(startPositions);

    const moveOneSpace = () => {
      if (cancelled) return;
      if (pathIndex >= moveAnimation.path.length) {
        const finalPositions = [...startPositions];
        finalPositions[moveAnimation.player] = moveAnimation.finalPosition;
        setVisualPositions(finalPositions);
        onMoveComplete(moveAnimation.id);
        return;
      }

      const nextPositions = [...startPositions];
      nextPositions[moveAnimation.player] = moveAnimation.path[pathIndex];
      startPositions[moveAnimation.player] = nextPositions[moveAnimation.player];
      setVisualPositions(nextPositions);
      pathIndex += 1;
      timer = window.setTimeout(moveOneSpace, MOVE_STEP_MS);
    };

    timer = window.setTimeout(moveOneSpace, 90);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [moveAnimation?.id]);

  const getSpaceTransform = (spaceId: number) => {
    if (spaceId === 0) return { isCorner: true as const, x: 1000 - C, y: 1000 - C, cx: 1000 - C / 2, cy: 1000 - C / 2, rot: 0 };
    if (spaceId === 10) return { isCorner: true as const, x: 0, y: 1000 - C, cx: C / 2, cy: 1000 - C / 2, rot: 0 };
    if (spaceId === 20) return { isCorner: true as const, x: 0, y: 0, cx: C / 2, cy: C / 2, rot: 0 };
    if (spaceId === 30) return { isCorner: true as const, x: 1000 - C, y: 0, cx: 1000 - C / 2, cy: C / 2, rot: 0 };

    if (spaceId > 0 && spaceId < 10) {
      const i = spaceId - 1;
      return { isCorner: false as const, x: 0, y: 0, cx: 1000 - C - (i + 0.5) * W, cy: 1000 - C / 2, rot: 0 };
    }
    if (spaceId > 10 && spaceId < 20) {
      const i = spaceId - 11;
      return { isCorner: false as const, x: 0, y: 0, cx: C / 2, cy: 1000 - C - (i + 0.5) * W, rot: 90 };
    }
    if (spaceId > 20 && spaceId < 30) {
      const i = spaceId - 21;
      return { isCorner: false as const, x: 0, y: 0, cx: C + (i + 0.5) * W, cy: C / 2, rot: 180 };
    }
    const i = spaceId - 31;
    return { isCorner: false as const, x: 0, y: 0, cx: 1000 - C / 2, cy: C + (i + 0.5) * W, rot: -90 };
  };

  const buildHereGlow = game.canBuildThisTurn || game.allowBuildAnyTurn || game.freePartPending;
  const handleDeckClick = (deck: 'question' | 'mystery') => {
    onPickCard(deck);
  };
  const renderCardDeck = (deck: 'question' | 'mystery', count: number, transform: string) => {
    const active = pendingCardPick === deck;
    const label = deck === 'question' ? 'QUESTION' : 'MYSTERY';
    return (
      <g
        key={deck}
        transform={transform}
        className={'board-card-deck cursor-pointer' + (active ? ' board-card-deck-pickable' : '')}
        role="button"
        tabIndex={0}
        aria-label={active ? 'Pick a card from the ' + label + ' deck. ' + count + ' cards.' : 'Face-down ' + label + ' deck. Land on a matching space to pick a card.'}
        onClick={() => handleDeckClick(deck)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleDeckClick(deck);
          }
        }}
      >
        <rect x="-102" y="-48" width="204" height="96" rx="4" fill={active ? 'rgba(255,248,218,0.58)' : 'rgba(157,129,101,0.2)'} stroke={active ? '#f6bd35' : '#16100b'} strokeWidth={active ? '4' : '2.2'} strokeDasharray={active ? '0' : '6 4'} />
        <rect className="board-card-stack" x="-82" y="-31" width="47" height="63" rx="4" fill={deck === 'question' ? '#795333' : '#34312d'} stroke="#1a120b" strokeWidth="2" transform="rotate(-8 -58 0)" />
        <rect className="board-card-face" x="-78" y="-35" width="47" height="63" rx="4" fill={deck === 'question' ? '#d9bd8b' : '#b9b8b2'} stroke="#1a120b" strokeWidth="2.5" />
        <rect x="-73" y="-30" width="37" height="53" rx="2" fill="none" stroke={deck === 'question' ? '#573a23' : '#33312e'} strokeWidth="1.4" />
        {deck === 'question' ? (
          <g aria-hidden="true">
            <path d="M-55 -23  -42 -15 -55 -7 -68 -15Z" fill="#f7e179" stroke="#322218" strokeWidth="1.2" />
            <path d="M-68 -15 -55 -7 -55 7 -68 -1Z" fill="#dfa938" stroke="#322218" strokeWidth="1.2" />
            <path d="M-42 -15 -55 -7 -55 7 -42 -1Z" fill="#df7b35" stroke="#322218" strokeWidth="1.2" />
            <text x="-55" y="19" textAnchor="middle" fill="#362112" fontSize="7" fontWeight="900">?</text>
          </g>
        ) : (
          <g aria-hidden="true">
            <circle cx="-57" cy="-5" r="12" fill="#8e8b84" stroke="#24211e" strokeWidth="2.4" />
            <line x1="-48" y1="4" x2="-39" y2="13" stroke="#24211e" strokeWidth="3.2" strokeLinecap="round" />
            <text x="-57" y="-1" textAnchor="middle" fill="#24211e" fontSize="12" fontWeight="900">?</text>
          </g>
        )}
        <text x="27" y="-7" textAnchor="middle" fill="#140e0a" fontFamily="sans-serif" fontSize={deck === 'question' ? '16' : '17'} fontWeight="900" letterSpacing="0.7" transform={deck === 'mystery' ? 'rotate(180 27 -7)' : undefined}>{label}</text>
        <text x="27" y="13" textAnchor="middle" fill={active ? '#7b350d' : '#39291b'} fontFamily="sans-serif" fontSize="9" fontWeight="900" letterSpacing="0.7">{active ? 'PICK ONE' : 'LAND TO DRAW'}</text>
        <text x="27" y="28" textAnchor="middle" fill="#49301f" fontFamily="sans-serif" fontSize="8" fontWeight="700">{count} in deck</text>
      </g>
    );
  };

  return (
    <div className="w-full max-w-[760px] aspect-square mx-auto shadow-[0_20px_55px_rgba(0,0,0,0.8)] rounded-sm overflow-hidden border-2 border-[#120d09] bg-[#120d09]">
      <svg viewBox="0 0 1000 1000" className={'w-full h-full block select-none' + (isMoving ? ' board-is-moving' : '')} role="group" aria-label="Interactive Bayanihan Builders game board">
        <defs>
          <radialGradient id="parchmentBase" cx="50%" cy="48%" r="60%">
            <stop offset="0%" stopColor="#b2987d" />
            <stop offset="65%" stopColor="#9d8165" />
            <stop offset="100%" stopColor="#856a4f" />
          </radialGradient>
          <radialGradient id="coffeeStain1" cx="20%" cy="62%" r="36%">
            <stop offset="0%" stopColor="#5a3b22" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#9d8165" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="coffeeStain2" cx="62%" cy="18%" r="34%">
            <stop offset="0%" stopColor="#5c3e26" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#9d8165" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="coffeeStain3" cx="84%" cy="76%" r="34%">
            <stop offset="0%" stopColor="#5a3b22" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#9d8165" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="coffeeStain4" cx="15%" cy="14%" r="28%">
            <stop offset="0%" stopColor="#5a3b22" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#9d8165" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect x="128" y="128" width="744" height="744" fill="url(#parchmentBase)" />
        <rect x="128" y="128" width="744" height="744" fill="url(#coffeeStain1)" />
        <rect x="128" y="128" width="744" height="744" fill="url(#coffeeStain2)" />
        <rect x="128" y="128" width="744" height="744" fill="url(#coffeeStain3)" />
        <rect x="128" y="128" width="744" height="744" fill="url(#coffeeStain4)" />

        <g opacity="0.34" stroke="#362112" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g transform="translate(260, 148)">
            <path d="M18 186 Q96 210 185 180 L166 202 Q96 222 36 200 Z" fill="#362112" opacity="0.55" />
            <line x1="98" y1="186" x2="98" y2="28" strokeWidth="4.5" />
            <polygon points="101,32 186,142 101,158" strokeWidth="3.5" />
            <polygon points="94,54 32,146 94,154" strokeWidth="3" />
            <line x1="101" y1="62" x2="146" y2="88" strokeWidth="2.5" />
            <line x1="101" y1="92" x2="164" y2="118" strokeWidth="2.5" />
            <line x1="101" y1="122" x2="178" y2="140" strokeWidth="2.5" />
            <path d="M-24 214 Q16 196 52 214 T128 214 T204 214" strokeWidth="3" />
            <path d="M-10 228 Q30 210 66 228 T142 228 T216 228" strokeWidth="2.4" />
          </g>
          <g transform="translate(520, 185)">
            <rect x="28" y="62" width="210" height="76" rx="12" strokeWidth="4" />
            <path d="M36 62 L62 28 H208 L230 62" strokeWidth="4" />
            <path d="M238 88 H266 Q278 88 278 106 V136 H238" strokeWidth="3.5" />
            <circle cx="72" cy="144" r="24" strokeWidth="4.5" />
            <circle cx="72" cy="144" r="10" strokeWidth="2.5" />
            <circle cx="204" cy="144" r="24" strokeWidth="4.5" />
            <circle cx="204" cy="144" r="10" strokeWidth="2.5" />
            <rect x="66" y="74" width="38" height="28" rx="4" strokeWidth="3" />
            <rect x="116" y="74" width="38" height="28" rx="4" strokeWidth="3" />
            <rect x="166" y="74" width="38" height="28" rx="4" strokeWidth="3" />
            <path d="M18 176 Q62 154 106 176 T194 176 T282 176" strokeWidth="2.8" />
          </g>
          <g transform="translate(148, 378)">
            <circle cx="62" cy="54" r="18" strokeWidth="3" />
            <circle cx="92" cy="54" r="18" strokeWidth="3" />
            <circle cx="77" cy="30" r="18" strokeWidth="3" />
            <circle cx="66" cy="78" r="18" strokeWidth="3" />
            <circle cx="88" cy="78" r="18" strokeWidth="3" />
            <circle cx="77" cy="54" r="7" fill="#362112" />
            <polygon points="274,56 280,70 296,70 284,80 288,94 274,85 260,94 264,80 252,70 268,70" strokeWidth="2.5" />
            <path d="M14 148 Q72 108 148 118 Q194 128 214 168 Q174 214 98 216 Q38 206 14 148 Z" strokeWidth="3.8" />
            <path d="M36 134 Q-4 92 40 66" strokeWidth="4.5" />
            <path d="M132 114 Q186 72 222 94" strokeWidth="4.5" />
            <ellipse cx="128" cy="156" rx="16" ry="8" fill="#362112" opacity="0.65" />
          </g>
          <path d="M598 548 Q725 612 862 562" strokeWidth="3" />
          {[614, 650, 686, 722, 758, 794, 830].map((x, idx) => (
            <polygon key={idx} points={`${x},${564 + (idx % 2) * 10} ${x + 26},${570 + (idx % 2) * 10} ${x + 13},${604 + (idx % 2) * 10}`} fill="#362112" opacity="0.45" />
          ))}
          <g transform="translate(362, 608)">
            <circle cx="136" cy="54" r="24" strokeWidth="3.5" />
            <path d="M112 46 Q136 24 160 46" strokeWidth="2.8" />
            <path d="M108 88 Q46 112 10 82" strokeWidth="3.5" />
            <path d="M164 88 Q210 108 242 68" strokeWidth="3.5" />
            <ellipse cx="86" cy="102" rx="26" ry="16" strokeWidth="3" />
            <ellipse cx="186" cy="102" rx="26" ry="16" strokeWidth="3" />
            <path d="M106 106 L74 260 H198 L166 106 Z" strokeWidth="3.8" />
            <path d="M120 118 L108 258 M152 118 L164 258" strokeWidth="2.2" />
            <path d="M84 218 Q136 234 188 218" strokeWidth="2.2" />
          </g>
          <g transform="translate(158, 738)">
            <polygon points="154,28 32,126 276,126" strokeWidth="4" />
            <path d="M82 126 Q154 156 226 126" strokeWidth="3" />
            <line x1="154" y1="28" x2="94" y2="126" strokeWidth="2" />
            <line x1="154" y1="28" x2="154" y2="126" strokeWidth="2" />
            <line x1="154" y1="28" x2="214" y2="126" strokeWidth="2" />
            <path d="M162 -6 Q172 -18 182 -6 Q192 -18 202 -6" strokeWidth="2.4" />
          </g>
        </g>

        {renderCardDeck('mystery', mysteryCardsRemaining, 'translate(260, 255) rotate(-45)')}

        <g transform="translate(744, 232)" onClick={() => onOpenBuilder(game.currentTurn)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpenBuilder(game.currentTurn); } }} role="button" tabIndex={0} aria-label={`Build Here for ${game.players[game.currentTurn].name}`} className="cursor-pointer hover:opacity-85">
          <rect x="-102" y="-52" width="204" height="104" fill={buildHereGlow ? 'rgba(52,211,153,0.32)' : 'rgba(157,129,101,0.12)'} stroke={buildHereGlow ? '#065f46' : '#16100b'} strokeWidth={buildHereGlow ? '3.5' : '2'} strokeDasharray="6 4" />
          <text x="0" y="8" textAnchor="middle" fill="#140e0a" fontFamily="sans-serif" fontSize="20" fontWeight="600" letterSpacing="0.8" transform="rotate(180)">BUILD HERE</text>
        </g>

        <g transform="translate(260, 790)" onClick={() => onOpenBuilder(game.currentTurn)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpenBuilder(game.currentTurn); } }} role="button" tabIndex={0} aria-label={`Build Here for ${game.players[game.currentTurn].name}`} className="cursor-pointer hover:opacity-85">
          <rect x="-104" y="-52" width="208" height="104" fill={buildHereGlow ? 'rgba(52,211,153,0.32)' : 'rgba(157,129,101,0.12)'} stroke={buildHereGlow ? '#065f46' : '#16100b'} strokeWidth={buildHereGlow ? '3.5' : '2'} strokeDasharray="6 4" />
          <text x="0" y="8" textAnchor="middle" fill="#140e0a" fontFamily="sans-serif" fontSize="20" fontWeight="600" letterSpacing="0.8">BUILD HERE</text>
        </g>

        {renderCardDeck('question', questionCardsRemaining, 'translate(746, 738) rotate(-42)')}

        <g transform="translate(508, 514) rotate(-34)" className="pointer-events-none">
          <text x="4" y="4" textAnchor="middle" fill="rgba(20,12,7,0.42)" fontFamily="ui-rounded, 'Trebuchet MS', sans-serif" fontSize="94" fontWeight="900" letterSpacing="5">BaYanihan</text>
          <text x="0" y="0" textAnchor="middle" fill="#5e361a" stroke="#140d08" strokeWidth="11" paintOrder="stroke fill" strokeLinejoin="round" fontFamily="ui-rounded, 'Trebuchet MS', sans-serif" fontSize="94" fontWeight="900" letterSpacing="5">BaYanihan</text>
          <text x="0" y="0" textAnchor="middle" fill="none" stroke="#a66f46" strokeWidth="1.6" strokeDasharray="5 7" fontFamily="ui-rounded, 'Trebuchet MS', sans-serif" fontSize="94" fontWeight="900" letterSpacing="5">BaYanihan</text>
          <text x="8" y="56" textAnchor="middle" fill="#4d2b14" stroke="#140d08" strokeWidth="8" paintOrder="stroke fill" strokeLinejoin="round" fontFamily="ui-rounded, 'Trebuchet MS', sans-serif" fontSize="44" fontWeight="900" letterSpacing="10">builders</text>
        </g>

        {BOARD_SPACES.map((space) => {
          const t = getSpaceTransform(space.id);
          const isHighlighted = highlightSpaceId === space.id;
          const isMoneyGame = space.type === 'money';
          const spaceClass = 'board-space cursor-pointer hover:brightness-110' + (isHighlighted ? ' landing-space' : '');
          const spaceLabel = `${space.name}. ${space.description}`;
          const handleSpaceKeyDown = (event: React.KeyboardEvent<SVGGElement>) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              onSelectSpace(space);
            }
          };

          if (t.isCorner) {
            return (
              <g key={space.id} transform={`translate(${t.x}, ${t.y})`} onClick={() => onSelectSpace(space)} onKeyDown={handleSpaceKeyDown} role="button" tabIndex={0} aria-label={spaceLabel} className={spaceClass}>
                <CornerArtworkSvg type={space.type} />
                <rect x="0" y="0" width={C} height={C} fill="none" stroke={isHighlighted ? '#fde047' : '#120d09'} strokeWidth={isHighlighted ? '6' : '2.6'} />
              </g>
            );
          }

          return (
            <g key={space.id} transform={`translate(${t.cx}, ${t.cy}) rotate(${t.rot})`} onClick={() => onSelectSpace(space)} onKeyDown={handleSpaceKeyDown} role="button" tabIndex={0} aria-label={spaceLabel} className={spaceClass}>
              <rect x={-W / 2} y={-C / 2} width={W} height={C} fill="#694d36" stroke={isHighlighted ? '#fde047' : '#120d09'} strokeWidth={isHighlighted ? '5' : '2.4'} />
              {isMoneyGame ? (
                <rect x={-W / 2 + 1} y={-C / 2 + 1} width={W - 2} height={26} fill="#14100c" />
              ) : space.type === 'step_forward' ? (
                <g fill="#120d09" fontFamily="sans-serif" fontWeight="600" textAnchor="middle">
                  <text x="0" y={-C / 2 + 15} fontSize="9.5">STEP FORWARD</text>
                  <text x="0" y={-C / 2 + 27} fontSize="10">{space.steps} TIMES</text>
                </g>
              ) : (
                <text x="0" y={-C / 2 + 22} textAnchor="middle" fill="#120d09" fontFamily="sans-serif" fontWeight="600" fontSize={space.name.length > 7 ? '13.5' : '15.5'}>
                  {space.name.toUpperCase()}
                </text>
              )}
              <g transform={`translate(0, ${isMoneyGame ? 2 : space.amount ? 2 : 10})`}>
                <PixelTileIconSvg type={space.type} />
              </g>
              {isMoneyGame ? (
                <g fill="#120d09" fontFamily="sans-serif" textAnchor="middle">
                  <text x="0" y={C / 2 - 23} fontSize={space.name.length > 10 ? '10.2' : '12'} fontWeight="500">{space.name}</text>
                  <text x="0" y={C / 2 - 6} fontSize="16.5" fontWeight="600">P {space.amount}</text>
                </g>
              ) : space.amount ? (
                <text x="0" y={C / 2 - 8} textAnchor="middle" fill="#120d09" fontFamily="sans-serif" fontSize="16.5" fontWeight="600">P {space.amount}</text>
              ) : null}
            </g>
          );
        })}

        <rect x={C} y={C} width={1000 - C * 2} height={1000 - C * 2} fill="none" stroke="#120d09" strokeWidth="3" />

        {game.players.map((p, idx) => {
          const position = visualPositions?.[idx] ?? p.position;
          const t = getSpaceTransform(position);
          const group = game.players.filter((player, otherIndex) => (visualPositions?.[otherIndex] ?? player.position) === position);
          const slot = group.findIndex((player) => player.id === p.id);
          const crowded = group.length > 1;
          const angle = (Math.PI * 2 * slot / group.length) - Math.PI / 2;
          const offsetX = crowded ? (game.players.length > 2 ? Math.cos(angle) * 18 : slot === 0 ? -18 : 18) : 0;
          const offsetY = crowded ? (game.players.length > 2 ? Math.sin(angle) * 18 : slot === 0 ? -8 : 10) : 0;
          const pawnRadius = game.players.length > 2 ? 12 : 20;
          const pawnFontSize = game.players.length > 2 ? 13 : 20;
          const isTurn = game.currentTurn === p.id;
          return (
            <g key={p.id} transform={`translate(${t.cx + offsetX}, ${t.cy + offsetY})`} className={'pointer-events-none pawn-position' + (isTurn ? ' active-pawn' : '')}>
              <g className={isTurn ? 'animate-pawn-hop' : ''}>
                <circle cx="0" cy="3" r={pawnRadius + 2} fill="rgba(0,0,0,0.45)" />
                <circle cx="0" cy="0" r={pawnRadius} fill={p.color} stroke={isTurn ? '#fde047' : '#ffffff'} strokeWidth={isTurn ? '3.5' : '2.5'} />
                <text x="0" y={game.players.length > 2 ? '4.5' : '7'} textAnchor="middle" fontSize={pawnFontSize}>{p.avatar}</text>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
