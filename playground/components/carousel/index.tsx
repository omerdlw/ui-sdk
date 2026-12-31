import { Carousel, Image } from "@omerdlw/ui-sdk";

import { pictures } from "../../pictures";
import {
  amount,
  choice,
  demo,
  element,
  toggle,
} from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Cards from "./cards";
import Focus from "./focus";
import Gallery from "./gallery";

export const entry: Entry = {
  group: "Media",
  demo: demo({
    controls: {
      perView: amount([1, 4, 0.5], 0, 2.5),
      gap: choice(["none", "xs", "sm", "md", "lg"], "md"),
      align: choice(["start", "center"], "start"),
      arrows: toggle(true, true),
      dots: toggle(true),
    },
    render: (props) => (
      <Carousel aria-label="Locations" className="w-full" {...props}>
        {pictures.map(({ alt, src }) => (
          <Image alt={alt} key={alt} ratio={4 / 3} src={src} />
        ))}
      </Carousel>
    ),
    code: (attributes) =>
      element(
        "Carousel",
        ['aria-label="Locations"', ...attributes],
        `{pictures.map(({ alt, src }) => (
  <Image alt={alt} key={alt} ratio={4 / 3} src={src} />
))}`,
      ),
  }),
  examples: [
    {
      title: "One at a time",
      about: "A single slide in view, with dots that say how many there are.",
      file: "gallery",
      Show: Gallery,
    },
    {
      title: "A centred slide",
      about: "The neighbours step back while they are partly out of sight.",
      file: "focus",
      Show: Focus,
    },
    {
      title: "Cards with text",
      about:
        "Any element can be a slide. Without perView, each keeps a width of its own.",
      file: "cards",
      Show: Cards,
    },
  ],
};
