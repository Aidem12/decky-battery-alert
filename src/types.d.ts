// react-icons 5.3 references the pre-React 19 global JSX.Element.
declare namespace JSX {
  type Element = import("react").JSX.Element;
}

declare module "*.svg" {
  const content: string;
  export default content;
}

declare module "*.png" {
  const content: string;
  export default content;
}

declare module "*.jpg" {
  const content: string;
  export default content;
}
