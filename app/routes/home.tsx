import type { Route } from "./+types/home";
import { Grid } from "~/sudoku/grid";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {
  return <Grid />;
}
