export default function ServiceCard({ service }) {
  return (
    <article className="card">
      <div className="top"><span className="tag">{service.badge}</span><span className="price">{service.price}</span></div>
      <h2 className="card-title">{service.title}</h2>
      <p className="lead">{service.desc}</p>
    </article>
  );
}
