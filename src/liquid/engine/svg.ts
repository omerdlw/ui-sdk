const SVG = "http://www.w3.org/2000/svg";

export const add = (
  parent: Element,
  name: string,
  attributes: Readonly<Record<string, string>>,
): Element => {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes))
    node.setAttribute(key, value);
  parent.append(node);
  return node;
};

/** Where filters live: on the page, and nowhere to be seen. */
export const mountArt = (): Element =>
  add(document.body, "svg", {
    "aria-hidden": "true",
    style:
      "position:absolute;width:0;height:0;pointer-events:none;overflow:hidden",
  });

/** A filter over just what it is given, in the colours one sees. */
export const addFilter = (art: Element, id: string): Element =>
  add(art, "filter", {
    "color-interpolation-filters": "sRGB",
    height: "100%",
    id,
    width: "100%",
    x: "0",
    y: "0",
  });
