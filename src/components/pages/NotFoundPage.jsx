
const NotFoundPage = () => (
  <main className="nf-page">
    <div className="nf-content">
      <div className="nf-visual">
        <img
          src="/assets/images/404.jpg"
          alt="Page not found"
          width={300}
        />
      </div>

      <h1 className="nf-title">404 not found</h1>
      <p className="nf-message">
        The page or record you&rsquo;re looking for may have been deleted,
        merged with another, or moved.
      </p>
    </div>
  </main>
);

export default NotFoundPage;