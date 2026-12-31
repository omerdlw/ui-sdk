import { Carousel, Image } from "@omerdlw/ui-sdk";

import { pictures } from "../../pictures";

export default function Gallery() {
  return (
    <Carousel
      aria-label="Property photos"
      className="w-full max-w-lg"
      dots
      perView={1}
    >
      {pictures.map(({ alt, src }) => (
        <Image alt={alt} key={alt} radius="lg" ratio={16 / 9} src={src} />
      ))}
    </Carousel>
  );
}
