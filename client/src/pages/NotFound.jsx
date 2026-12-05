
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

function NotFound() {
  return (
    <section
      className="container"
      style={{
        minHeight: '65vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        paddingBlock: 70,
      }}
    >
      <Compass size={55} color="var(--color-primary)" />

      <h1
        style={{
          fontSize: 'clamp(70px, 15vw, 130px)',
          fontWeight: 700,
          color: 'var(--color-primary)',
          lineHeight: 1.1,
          marginTop: 15,
        }}
      >
        404
      </h1>

      <h2 className="section-title" style={{ marginTop: 10 }}>
        Page not found
      </h2>

      <p className="text-muted" style={{ marginTop: 12, maxWidth: 420 }}>
        Looks like this page doesn't exist or may have been moved.
        Let's get you back to exploring stories.
      </p>

      <Link
        to="/"
        className="btn btn-primary"
        style={{ marginTop: 28 }}
      >
        <ArrowLeft size={17} /> Back to Home
      </Link>
    </section>
  );
}

export default NotFound;
