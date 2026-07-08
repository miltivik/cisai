import { heroui } from "@heroui/react";

export default heroui({
  defaultTheme: "light",
  layout: {
    radius: {
      small: "5px",
      large: "20px",
    },
  },
  themes: {
    light: {
      colors: {
        primary: "#7a0d0d",
      },
    },
    dark: {
      colors: {
        primary: "#550000",
      },
    },
  },
});
