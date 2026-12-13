import Image from "next/image";

export default function SiteModal() {
  return (
    <div className="ov" id="ov" aria-hidden="true">
      <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="mt">
        <Image
          src="/jaanify-logo.png"
          width={945}
          height={945}
          alt=""
          unoptimized
        />
        <h3 id="mt" />
        <p id="mb" />
        <button className="btn pri" type="button" id="mx">
          Got it
        </button>
      </div>
    </div>
  );
}
