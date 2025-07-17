// import { createElement } from './createElement';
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

window.addEventListener('DOMContentLoaded', () => {
  const values = Object.values(languages);
  const totalVal = values.reduce((a, b) => a + b);

  const entries = Object.entries(languages);
  const per = entries.map(([key, val]) => {
    const percent = ((val / totalVal) * 100).toFixed(2) + '%';
    return [key, percent];
  });

  for (const [key, value] of per) {
    console.log(`${key} => ${value}`);
  }

  // append element
  // document.body.append(button, output);
  // // event handler
  // button.addEventListener('click', () => {
  //   fetchTest();
  // });
});
