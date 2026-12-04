import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-x flex min-h-screen flex-col justify-center font-mono">
      <p className="text-sm text-dim">$ cd {"/halaman-ini"}</p>
      <p className="mt-2 text-sm text-red">bash: no such file or directory</p>
      <h1 className="h2 mt-8">404</h1>
      <p className="mt-3 max-w-[48ch] text-muted">
        Halaman tidak ditemukan / Page not found.
      </p>
      <Link href="/" className="btn btn-primary mt-8 w-fit">
        cd ~
      </Link>
    </main>
  );
}
