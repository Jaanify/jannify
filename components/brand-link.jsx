import Image from "next/image";

export default function BrandLink({ isBlog = false }) {
  return (
    <a
      className="brand"
      href={isBlog ? "/#home" : "#home"}
      {...(!isBlog && { "data-go": "home" })}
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
