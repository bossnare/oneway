export const createElement = (
  element: string,
  className: string,
  textContent: string = "",
  attributes: Record<string, string> = {},
) => {
  const what = document.createElement(element);
  what.textContent = textContent;
  if (what) what.className = className ?? "";
  // if the element is a button, set its type to button
  // this is important for accessibility and usability
  if (element === "button") {
    what.setAttribute("type", "button");
  }
  for (const [name, value] of Object.entries(attributes)) {
    what.setAttribute(name, value);
  }
  // return this element created
  return what;
};
