export default function Footer() {
  return (
    <footer className="site-footer" id="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="brand footer-brand"><span className="brand-mark" aria-hidden="true">A</span><span>Alma Ayacuchana</span></div>
          <p>Una guía para descubrir con respeto la memoria, el arte y los paisajes de Ayacucho.</p>
        </div>
        <nav aria-label="Enlaces de turismo regional">
          <h2>Planifica tu viaje</h2>
          <a href="#destinos" id="footer-destinations-link" aria-label="Explorar destinos de Ayacucho">Explorar destinos</a>
          <a href="https://www.peru.travel/" target="_blank" rel="noreferrer" id="footer-peru-travel-link" aria-label="Visitar Turismo Perú en una nueva pestaña">Turismo Perú</a>
        </nav>
        <nav aria-label="Redes sociales">
          <h2>Síguenos</h2>
          <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" id="footer-instagram-link" aria-label="Visitar Instagram en una nueva pestaña">Instagram</a>
          <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" id="footer-facebook-link" aria-label="Visitar Facebook en una nueva pestaña">Facebook</a>
        </nav>
      </div>
      <div className="container footer-bottom">
        <small>© 2026 Guía Turística Ayacucho. Creado con cariño por nuestra tierra.</small>
      </div>
    </footer>
  )
}
