// import { createElement } from './createElement';
import { getPercent } from './getPercent';
import './index.css';

// const button = createElement('button', 'btn', 'Fetch') as HTMLButtonElement;
// const output = createElement('pre', 'output') as HTMLPreElement;

// const fetchTest = async () => {
//   try {
//     const res = await fetch('http://localhost:3000/ping');
//     const data = await res.json();
//     console.log(data);
//     output.innerText = JSON.stringify(data);
//     return data;
//   } catch (err) {
//     console.log(err);
//   }
// };

const languages = {
  javascript: 200,
  python: 100,
  rust: 80,
  php: 150,
};

const per = getPercent(languages);

window.addEventListener('DOMContentLoaded', () => {
  const html = per.map(([key, val]) => {
    return `
      <div id="${key}" style="width: ${val}; height: 100%;" class="languages">${key} ${val}</div>
    `;
  });

  const container = document.getElementById('container') as HTMLDivElement;
  if (container) container.innerHTML += html.join('');

  // append element
  // document.body.append(button, output);
  // // event handler
  // button.addEventListener('click', () => {
  //   fetchTest();
  // });
});
