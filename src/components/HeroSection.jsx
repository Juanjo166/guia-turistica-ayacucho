import SafeImage from './SafeImage.jsx'

const stats = [
  ['+30', 'iglesias históricas'],
  ['+3 mil', 'años de historia'],
  ['8', 'joyas para explorar'],
]

export default function HeroSection() {
  return (
    <section className="hero-section" id="inicio" aria-labelledby="hero-title">
      <SafeImage
        className="hero-background"
        src="/images/ui/hero-ayacucho.webp"
        alt=""
        width="1920"
        height="1080"
        loading="eager"
        fetchPriority="high"
      />
      <div className="hero-orb hero-orb-one" aria-hidden="true" />
      <div className="hero-orb hero-orb-two" aria-hidden="true" />
      <div className="container hero-content fade-in-up">
        <p className="eyebrow">Guía turística de Ayacucho</p>
        <h1 id="hero-title">Descubre el alma de los Andes</h1>
        <p className="hero-copy">
          Iglesias de piedra blanca, memoria Wari y paisajes que parecen pintados.
          Encuentra tu próxima historia en el corazón del Perú.
        </p>
        <a className="primary-button" href="#destinos" id="explore-catalog-button" aria-label="Explorar el catálogo de destinos">
          Explorar destinos <span aria-hidden="true">↓</span>
        </a>
        <dl className="hero-stats" aria-label="Datos destacados de Ayacucho">
          {stats.map(([value, label]) => (
            <div key={label}>
              <dt>{value}</dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
