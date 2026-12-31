import {
  Button,
  button,
  defineTheme,
  Input,
  input,
  UIProvider,
} from "@omerdlw/ui-sdk";

const themes = [
  defineTheme(button, {
    look: {
      root: {
        base: "rounded-full",
        variants: {
          intent: {
            primary: "bg-blue-700 text-white data-hovered:bg-blue-600",
          },
        },
      },
    },
  }),
  defineTheme(input, { look: { root: "rounded-full px-4" } }),
];

export default function Brand() {
  return (
    <UIProvider themes={themes}>
      <form
        className="flex flex-wrap gap-3"
        onSubmit={(event) => event.preventDefault()}
      >
        <Input aria-label="Email" placeholder="name@company.com" type="email" />
        <Button intent="primary" type="submit">
          Request a demo
        </Button>
      </form>
    </UIProvider>
  );
}
