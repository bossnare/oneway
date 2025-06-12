import { createElement } from './createElement';

const button = createElement('button', 'btn', 'Fetch') as HTMLButtonElement;
const output = createElement('div', 'output') as HTMLDivElement;

const fetchTest = async () => {
  const res = await fetch('http://localhost:3000/ping');
  const data = await res.json();
  console.log(data);
  return data;
};

window.addEventListener('DOMContentLoaded', () => {
  console.log(button);
  console.log(output);
  // append element
  document.body.append(button, output);

  // event handler
  let loading: boolean = true;
  let data: Object;

  button.addEventListener('click', () => {
    setTimeout(() => {
      data = fetchTest();
      console.log(data);
      loading = !loading;
      console.log(loading);
    }, 1000);

    console.log(data, loading);
    button.textContent = loading ? 'Loading...' : 'Fetch';

    output.textContent = '';
  });
});
