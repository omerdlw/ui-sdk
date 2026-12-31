import { Image } from "@omerdlw/ui-sdk";

import { pictures } from "../../pictures";
import { choice, demo, element, toggle } from "../../site/demo/controls";
import type { Entry } from "../../site/entry";
import Gallery from "./gallery";
import Missing from "./missing";

const RATIOS = { "16 / 9": 16 / 9, "3 / 2": 3 / 2, "1": 1 };

export const entry: Entry = {
  group: "Media",
  card: (
    <div className="w-52">
      <Image alt="" ratio={3 / 2} src={pictures[0]?.src} />
    </div>
  ),
  demo: demo({
    controls: {
      ratio: { ...choice(["16 / 9", "3 / 2", "1"], "1", "3 / 2"), aside: true },
      fit: choice(["cover", "contain"], "cover"),
      radius: choice(["none", "xs", "sm", "md", "lg"], "md"),
      missing: { ...toggle(), aside: true },
    },
    render: ({ missing, ratio, ...props }) => (
      <div className="w-full max-w-sm">
        <Image
          alt="Mountain range at dawn"
          ratio={RATIOS[ratio]}
          src={missing ? null : pictures[0]?.src}
          {...props}
        />
      </div>
    ),
    code: (attributes, { missing, ratio }) =>
      element("Image", [
        'alt="Mountain range at dawn"',
        `ratio={${ratio}}`,
        missing ? "src={null}" : "src={url}",
        ...attributes,
      ]),
  }),
  examples: [
    {
      title: "A grid",
      about:
        "The ratio holds every place, so nothing moves while the pictures arrive.",
      file: "gallery",
      Show: Gallery,
    },
    {
      title: "When there is none",
      about:
        "A missing or broken picture leaves an icon, or a fallback of your own.",
      file: "missing",
      Show: Missing,
    },
  ],
};
