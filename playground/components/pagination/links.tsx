import { Pagination } from "@omerdlw/ui-sdk";

export default function Links() {
  return (
    <Pagination
      count={5}
      href={(page) => `/components/pagination?page=${page}`}
      page={2}
    />
  );
}
