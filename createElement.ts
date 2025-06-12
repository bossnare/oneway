export const createElement = (
  element: string,
  className: string,
  textContent: string = 'Button'
) => {
  const what = document.createElement(element);
  what.textContent = textContent;
  if (what) what.className = className ?? '';
  // return this element
  return what;
};
