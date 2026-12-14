import Image from "next/image";
import Link from "next/link";

export default function BrandLink({ isBlog = false }) {
  if (isBlog) {
    return (
      <Link className="brand" href="/" aria-label="Jaanify home">
        <Image
          src="/jaanify-logo.png"
          width={945}
          height={945}
          alt="Jaanify logo"
          unoptimized
        />
        <span>Jaanify</span>
      </Link>
    );
  }

  return (
    <a
      className="brand"
      href="#home"
      data-go="home"
      aria-label="Jaanify home"
    >
      <Image
        src="/jaanify-logo.png"
        width={945}
        height={945}
        alt="Jaanify logo"
        unoptimized
      />
      <span>Jaanify</span>
    </a>
  );
}
