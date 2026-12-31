import { Carousel, Image } from "@omerdlw/ui-sdk";

import { pictures } from "../../pictures";

export default function Focus() {
  return (
    <Carousel
      align="center"
      aria-label="Destinations"
      className="w-full"
      defaultIndex={2}
      motion={{ slide: { outside: { opacity: 0.4, scale: 0.9 } } }}
      perView={1.6}
    >
      {pictures.map(({ alt, src }) => (
        <Image alt={alt} key={alt} radius="lg" ratio={3 / 2} src={src} />
      ))}
    </Carousel>
  );
}
