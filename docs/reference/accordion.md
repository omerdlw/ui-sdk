# Accordion

A list of headings, each opening what stands under it.

```tsx
<Accordion
  items={[
    { value: "shipping", label: "How long is shipping?", content: "Two days." },
    { value: "returns", label: "Can I return it?", content: "Within a month." },
  ]}
/>
```

| Prop            | Values                                                 | Default |
| --------------- | ------------------------------------------------------ | ------- |
| `items`         | `{ value, label, content, disabled? }`                 |         |
| `multiple`      | Lets more than one be open; the value is then an array | `false` |
| `value`         | What is open; `null` for none                          |         |
| `defaultValue`  | What is open at first, when the app does not hold it   | None    |
| `onChange`      | Called with what is open now                           |         |
| `level`         | `2` to `6`, the heading each label is                  | `3`     |
| `size`          | `xs` `sm` `md` `lg`                                    | `md`    |
| `look` `motion` | Classes and moments per part                           |         |

Everything else goes to the element around the list.

## Parts

| Part      | Holds                     | Moves by default |
| --------- | ------------------------- | ---------------- |
| `root`    | The whole list            |                  |
| `item`    | One heading and its panel |                  |
| `heading` | The heading               |                  |
| `trigger` | The button in it          |                  |
| `label`   | The words                 |                  |
| `chevron` | `draw.chevron`            | `open`           |
| `panel`   | The room that opens       |                  |
| `content` | What stands in it         |                  |

State: `open`, on every part of an item.

The height follows the product's `tempo`, and opens at once with reduced motion.

## Behaviour

- Pressing the open one closes it.
- Closed content stays in the page. In browsers that can, find in page looks there too and opens what it finds.
