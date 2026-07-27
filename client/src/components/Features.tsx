import Card from "./Card";

const features = [
  {
    icon: "📄",
    title: "Resume Analysis",
    description: "Get AI suggestions to improve your resume."
  },
  {
    icon: "💻",
    title: "Coding Practice",
    description: "Solve DSA problems and track your progress."
  },
  {
    icon: "🎤",
    title: "Mock Interviews",
    description: "Practice HR and technical interviews with AI."
  },
  {
    icon: "" ,
    title:"Aptitude lessons",
    description:"Pratice aptitude sums"
  }
];

function Features() {
  return (
    <section className="features">
      <h2>Why Choose PrepPilot?</h2>

      <div className="feature-grid">
      {features.map((feature) => (
    <Card
      icon={feature.icon}
      title={feature.title}
      description={feature.description}
    />
  ))}

      </div>
    </section>
  );
}

export default Features;