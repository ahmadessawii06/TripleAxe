function PlayerScore({ name, score, block, accent, onAdd, onRemove }) {
  return (
    <div className="score-player" style={{ '--accent': accent }}>
      <div className="score-player-name">
        <img src={block.image} alt="" width="20" height="20" />
        <span>{name}</span>
      </div>

      <div className="score-controls">
        <button type="button" className="score-btn score-btn-add" onClick={onAdd} aria-label={`زيادة نقطة لـ ${name}`}>
          +
        </button>
        <output className="score-value" aria-label={`نقاط ${name}`}>{score}</output>
        <button type="button" className="score-btn score-btn-remove" onClick={onRemove} aria-label={`إنقاص نقطة من ${name}`}>
          −
        </button>
      </div>
    </div>
  );
}

export function ScoreBar({ playerOne, playerTwo, onAddPoint, onRemovePoint }) {
  return (
    <section className="score-bar" aria-label="النتيجة">
      <PlayerScore
        {...playerOne}
        accent="#55ffff"
        onAdd={() => onAddPoint('player1')}
        onRemove={() => onRemovePoint('player1')}
      />
      <PlayerScore
        {...playerTwo}
        accent="#ff7dff"
        onAdd={() => onAddPoint('player2')}
        onRemove={() => onRemovePoint('player2')}
      />
    </section>
  );
}
