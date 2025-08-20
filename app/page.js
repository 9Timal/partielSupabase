import Link from 'next/link';

export default function Home() {
  return (
    <div>
      <h1>Bienvenue sur la galerie</h1>
      <nav>
        <Link href="/register">Inscription</Link><br />
        <Link href="/login">Connexion</Link><br />
        <Link href="/images">Mes images</Link>
      </nav>
    </div>
  );
}
