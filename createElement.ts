// export const createElement = (
//   element: string,
//   className: string,
//   textContent: string = 'Button'
// ) => {
//   const what = document.createElement(element);
//   what.textContent = textContent;
//   if (what) what.className = className ?? '';
//   // if the element is a button, set its type to button
//   // this is to prevent the button from submitting a form if it's inside one
//   // and to ensure it behaves as a button
//   // this is important for accessibility and usability
//   if (element === 'button') {
//     what.setAttribute('type', 'button');
//   }
//   // return this element created
//   return what;
// };
