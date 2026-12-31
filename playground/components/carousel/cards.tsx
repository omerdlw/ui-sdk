import { Carousel } from "@omerdlw/ui-sdk";

const plans = [
  { name: "Starter", price: "$0", text: "For individuals and trials." },
  { name: "Team", price: "$12", text: "Shared workspaces and roles." },
  { name: "Business", price: "$24", text: "Audit log and single sign-on." },
  { name: "Enterprise", price: "Custom", text: "Dedicated support." },
];

export default function Cards() {
  return (
    <Carousel aria-label="Plans" className="w-full">
      {plans.map(({ name, price, text }) => (
        <article
          className="h-full w-56 rounded-ui-lg bg-ui-control p-5"
          key={name}
        >
          <h4 className="font-medium">{name}</h4>
          <p className="mt-3 text-2xl font-semibold">{price}</p>
          <p className="mt-2 text-ui-foreground-muted">{text}</p>
        </article>
      ))}
    </Carousel>
  );
}
