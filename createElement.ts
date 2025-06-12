export const createElement = (element: string, className: string) => {
  const what = document.createElement(element);
  if (what) what.className = className ?? '';
  // return this element
  return what;
};
