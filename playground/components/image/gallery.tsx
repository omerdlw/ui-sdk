import { Image } from "@omerdlw/ui-sdk";

import { pictures } from "../../pictures";

export default function Gallery() {
  return (
    <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
      {pictures.map(({ alt, src }) => (
        <Image alt={alt} key={alt} ratio={4 / 3} src={src} />
      ))}
    </div>
  );
}
