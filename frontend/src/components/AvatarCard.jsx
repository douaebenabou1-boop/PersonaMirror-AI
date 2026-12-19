
function AvatarCard({ persona, onSelect }) {
  return (
    <button
      type="button"
      className="avatar-card"
      onClick={() => onSelect(persona.id)}
      style={{ "--avatar-color": persona.color }}
    >
      <div className="avatar-portrait">
        <div className="avatar-head">
          <div className="avatar-hair" />
          <div className="avatar-eyes">
            <span />
            <span />
          </div>
          <div className="avatar-smile" />
        </div>
        <div className="avatar-body" />
      </div>

      <span className="avatar-category">
        {persona.subtitle}
      </span>

      <h2>{persona.name}</h2>
      <p>{persona.description}</p>

      <span className="avatar-action">
        Dialoguer avec ce moi →
      </span>
    </button>
  );
}

export default AvatarCard;
