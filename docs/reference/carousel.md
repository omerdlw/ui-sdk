# Carousel

A row of anything that moves sideways.

```tsx
<Carousel aria-label="Products" perView={3.5}>
  {products.map((product) => (
    <ProductCard key={product.id} product={product} />
  ))}
</Carousel>
```

| Prop           | Values                                                    | Default |
| -------------- | --------------------------------------------------------- | ------- |
| `children`     | Each one becomes a slide; give them keys                  |         |
| `perView`      | Slides in sight at once; `1.2` for a glimpse of the next  |         |
| `gap`          | `none` `xs` `sm` `md` `lg`                                | `md`    |
| `align`        | `start` `center`: where a slide comes to rest             | `start` |
| `arrows`       | Shown to a mouse, never to a finger                       | `true`  |
| `dots`         | One for each place it can rest                            | `false` |
| `index`        | The slide it rests at; changing it travels there          |         |
| `defaultIndex` | Where it opens                                            | `0`     |
| `onChange`     | Called with the new slide, once per trip                  |         |
| `onNearEnd`    | The last slide is a view away at most; again as more come |         |
| `labels`       | What a screen reader says, for other languages            | English |
| `look`         | Classes per part                                          |         |
| `motion`       | Moments per part, or `false`                              |         |

Everything else goes to the root. Give it an `aria-label`.

Without `perView` slides keep the width of their content. For a width per screen size, use classes: `look={{ slide: "basis-1/2 lg:basis-1/4" }}`.

`onChange` reports where someone moved it, not where the app sent it. An app that ignores it does not hold the track back.

## Parts

| Part    | Holds                            | Moves by default         |
| ------- | -------------------------------- | ------------------------ |
| `root`  | Everything                       |                          |
| `stage` | The track and the arrows         |                          |
| `track` | What scrolls                     | `move`                   |
| `slide` | One child                        |                          |
| `arrow` | A button; `data-side` says which | `enter`, `exit`, `press` |
| `dots`  | The row of dots                  |                          |
| `dot`   | One of them, a button            |                          |
| `thumb` | What marks the current dot       | `move`                   |

States: `current` and `outside` on a slide, the latter while any of it is out of sight, and `dragging` on the track. A gallery whose neighbours step back:

```tsx
<Carousel
  align="center"
  motion={{ slide: { outside: { opacity: 0.4, scale: 0.9 } } }}
  perView={1.4}
>
```

`draw` replaces the arrows' icons, `next` and `previous`. Arrows sit halfway up; `--ui-carousel-arrow` on the root moves them, to the middle of a picture above its caption, say.

## Behaviour

- Arrows turn the page: whatever was cut off comes first. One with nowhere to go leaves, but not while the keyboard is on it.
- A mouse can drag and throw it. It lands on a slide, at the speed it was let go. A drag never presses what lies under it.
- Touch and wheel stay with the browser.
- The arrow keys, Home and End go slide by slide. From inside a slide they take focus along.
- Travel uses the spring of `track.move`. With reduced motion it is there at once.
- Its sides are cut with the corner radius of the slides, measured from their content, so a slide halfway out looks whole. While the keyboard is on it the cut opens, or it would clip the focus ring.
- It follows the writing direction, and stays where it is when slides are added after it.
- It never moves by itself, and it does not loop.
