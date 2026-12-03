import { ClayPartIcon } from './ClayPartIcon';
import { VILLAGE_PARTS } from '../data/villageParts';
import type { VillagePartId } from '../types/game';

type Builder = { name: string; token: string };
type PlacedPart = { id: number; partId: VillagePartId; builder: number };

const TOKEN_MARKS: Record<string, string> = {
  carabao: '🐃',
  bangka: '⛵',
  parol: '✦',
  sampaguita: '❀',
  tarsier: '◉',
  bahay: '⌂',
};

interface VillageWorkshopProps {
  builders: Builder[];
  activeBuilder: number;
  placedParts: PlacedPart[];
  onSelectBuilder: (index: number) => void;
  onAddPart: (partId: VillagePartId) => void;
  onRemovePart: (id: number) => void;
  onClear: () => void;
  onEdit: () => void;
  onHome: () => void;
}

export function VillageWorkshop({
  builders,
  activeBuilder,
  placedParts,
  onSelectBuilder,
  onAddPart,
  onRemovePart,
  onClear,
  onEdit,
  onHome,
}: VillageWorkshopProps) {
  const full = placedParts.length >= 12;

  return (
    <main className="workshop-screen">
      <header className="workshop-header">
        <div className="workshop-brand"><span aria-hidden="true">✦</span><strong>Bayanihan Builders</strong></div>
        <div className="workshop-header-actions">
          <button className="secondary" onClick={onEdit} type="button">Edit builders</button>
          <button className="icon-button" onClick={onHome} type="button" aria-label="Back to home">⌂</button>
        </div>
      </header>

      <section className="workshop-intro">
        <p className="eyebrow">Your shared village</p>
        <h1>Let’s build together</h1>
        <p>Pick a village piece and place it in your scene. Click any placed piece to remove it.</p>
      </section>

      <div className="builder-switch" aria-label="Choose which builder is placing pieces">
        {builders.map((builder, index) => (
          <button
            className={'builder-chip player-' + (index + 1) + (activeBuilder === index ? ' active' : '')}
            key={index}
            onClick={() => onSelectBuilder(index)}
            type="button"
            aria-pressed={activeBuilder === index}
          >
            <span className="builder-mark" aria-hidden="true">{TOKEN_MARKS[builder.token] ?? '✦'}</span>
            <span><small>BUILDER {index + 1}</small><strong>{builder.name}</strong></span>
          </button>
        ))}
      </div>

      <div className="workshop-layout">
        <section className="village-workspace">
          <div className="canvas-heading">
            <div><strong>Your village</strong><span>{placedParts.length} of 12 pieces placed</span></div>
            <button className="text-button" disabled={!placedParts.length} onClick={onClear} type="button">Clear scene</button>
          </div>
          <div className="workshop-stage">
            <span className="stage-sun" aria-hidden="true">☀</span>
            <span className="stage-hill stage-hill-back" aria-hidden="true" />
            <span className="stage-hill stage-hill-front" aria-hidden="true" />
            <span className="stage-river" aria-hidden="true" />
            {placedParts.length === 0 && (
              <div className="empty-village">
                <span aria-hidden="true">✦</span>
                <strong>Your village starts here</strong>
                <small>Choose a piece from the tray to place it.</small>
              </div>
            )}
            {placedParts.map((piece, index) => {
              const part = VILLAGE_PARTS.find((item) => item.id === piece.partId);
              const column = index % 4;
              const row = Math.floor(index / 4);
              return (
                <button
                  className={'placed-piece player-' + (piece.builder + 1)}
                  key={piece.id}
                  style={{ left: (12 + column * 24) + '%', top: (45 + row * 23) + '%' }}
                  onClick={() => onRemovePart(piece.id)}
                  type="button"
                  title={'Remove ' + (part?.name ?? 'piece')}
                  aria-label={'Remove ' + (part?.name ?? 'piece')}
                >
                  <ClayPartIcon partId={piece.partId} className="placed-piece-icon" />
                  <span>{part?.name}</span>
                  <i>{builders[piece.builder]?.name}</i>
                </button>
              );
            })}
          </div>
          <p className="workspace-hint">Free placement preview · Select a builder above, then add pieces from the tray.</p>
        </section>

        <aside className="piece-tray">
          <div className="tray-heading">
            <div><strong>Village pieces</strong><span>Choose what to add</span></div>
            <span className="tray-count">{placedParts.length}/12</span>
          </div>
          <div className="part-list">
            {VILLAGE_PARTS.map((part) => (
              <button
                className="part-option"
                key={part.id}
                onClick={() => onAddPart(part.id)}
                type="button"
                disabled={full}
              >
                <span className="part-option-icon"><ClayPartIcon partId={part.id} className="part-illustration" /></span>
                <span className="part-option-copy"><strong>{part.name}</strong><small>{part.desc}</small></span>
                <span className="part-add" aria-hidden="true">+</span>
              </button>
            ))}
          </div>
          {full && <p className="tray-note">Your scene is full. Remove a piece to make room.</p>}
        </aside>
      </div>
    </main>
  );
}

