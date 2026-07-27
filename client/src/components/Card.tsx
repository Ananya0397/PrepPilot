type CardProps = {
  icon: string;
  title: string;
  description: string;
};

function Card({ icon, title, description }: CardProps) {
  return (
    <div className="card">
      <div className="card-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export default Card;