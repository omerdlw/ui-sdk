# Motion

Every part moves in named moments that a product can change, slow down or leave out.

## Moments

A moment is a pose and its timing. This button lifts under the pointer:

<!-- example: moments -->

| Moment          | Is                                            |
| --------------- | --------------------------------------------- |
| `enter`, `exit` | The pose a part arrives from, and leaves to   |
| `hover`         | Held while the pointer is over it             |
| `press`         | Held while it is pressed                      |
| `move`          | Paces a part on its way to another place      |
| A state's name  | Held while the state lasts, such as `loading` |

A pose sets `x`, `y`, `scale`, `rotate`, `blur` and `opacity`. Set a moment to `false` to remove it, or a part to `false` to still it. The first four are written to the CSS `translate`, `scale` and `rotate` properties, so a part that moves this way should not use those properties for its own layout; `transform` stays free.

## Springs

Timing is a named spring, a spring of your own such as `{ duration: 0.4, bounce: 0.2 }`, or a `tween`.

| Name     | Duration | Bounce | For                            |
| -------- | -------- | ------ | ------------------------------ |
| `touch`  | 0.25 s   | 0      | An answer to a press           |
| `snappy` | 0.35 s   | 0.15   | Small things that arrive       |
| `smooth` | 0.55 s   | 0      | Larger things that travel      |
| `heavy`  | 0.9 s    | 0.1    | What should feel like a weight |

## The pace of a product

`tempo` multiplies every duration below a `UIProvider`: 2 is half the speed. `springs` redefines the names.

<!-- example: tempo -->

## Reduced motion

When someone asks their system for less motion, that outranks every customisation. Fades stay, gestures stop moving, and states take their pose at once. There is nothing to set up.

`motion={false}` stills one component for everyone.
