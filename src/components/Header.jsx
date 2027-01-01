export default function Header({ isAdmin = false }) {
  return (
    <header>
      <div className="wrap">
        <nav>
          <span className="brand">Brighton Paw Care</span>
          <div className="nav-actions">
            {isAdmin ? (
              <a className="btn btn-secondary" href="#">← Back to site</a>
            ) : (
              <>
                <a className="muted-link" href="#reviews">Reviews</a>
                <a className="muted-link" href="#admin">Admin</a>
                <a className="btn" href="#booking">Book dates</a>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
