import { createElement } from './createElement';

const button = createElement('button', '') as HTMLButtonElement;
const output = createElement('div', '') as HTMLDivElement;

const fetchTest = async () => {
  const res = await fetch('http://localhost:3000/ping');
  const data = await res.json();
  console.log(data);
  return data;
};

window.addEventListener('DOMContentLoaded', () => {
  console.log(button);
  console.log(output);
  button.addEventListener('click', () => {});
});
