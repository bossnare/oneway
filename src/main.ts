// import { createElement } from './createElement';
import { createElement } from './createElement';
import { getPercent } from './getPercent';
import './index.css';

import ColorThief from 'colorthief';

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
  rust: 50,
  php: 10,
};

const per = getPercent(languages);

window.addEventListener('DOMContentLoaded', () => {
  // const html = per.map(([key, val]) => {
  //   return `
  //     <div id="${key}" style="width: ${val}; height: 100%;" class="languages"></div>

  //   `;
  // });

  const container = document.getElementById('container') as HTMLDivElement;
  // if (container) container.innerHTML += html.join('');

  // const expired = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  // const now = new Date();
  // const format = expired.toLocaleDateString('fr-FR', {
  //   day: '2-digit',
  //   month: 'long',
  //   year: 'numeric',
  // });
  // console.log((expired.getTime() - now.getTime()) / 1000, format);

  const img = document.getElementById('example') as HTMLImageElement;
  const thief = new ColorThief();
  const palette = thief.getPalette(img, 5);
  console.log(`Palette: ${palette}`);
  // const output = createElement('div', 'output');

  palette &&
    palette.map((color, index) => {
      const output = createElement('div', 'output', `rgb(${color})`);
      output.style.background = `rgb(${color})`;

      console.log(`${index}: ${output}`);
      if (container) container.appendChild(output);
    });

  // append element
  // document.body.append(button, output);
  // // event handler
  // button.addEventListener('click', () => {
  //   fetchTest();
  // });
});
