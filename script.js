const form = document.getElementById('search-form');
const input = document.getElementById('search-input');
const resultDiv = document.getElementById('result');
const themeBtn = document.getElementById('theme-btn');
const clearBtn = document.getElementById('clear-btn');

const API_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

document.addEventListener('DOMContentLoaded', renderSavedWords);

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const word = input.value.trim().toLowerCase();
  if (word === '') {
    showError('Please enter a word');
    return;
  }
  getWord(word);
});


clearBtn.addEventListener('click', () => {
  input.value = '';
  resultDiv.innerHTML = '<p>Type in any word you would like to learn more about.</p>';
  renderSavedWords();
  clearBtn.classList.add('hidden');
  input.focus();
});

async function getWord(word) {
  resultDiv.innerHTML = '<p>Loading...</p>';
  try {
    const res = await fetch(API_URL + word);
    if (!res.ok) throw new Error('Word not found. Try another one.');
    const data = await res.json();
    displayWord(data[0]);
    clearBtn.classList.remove('hidden');
  } catch (err) {
    showError(err.message);
    clearBtn.classList.add('hidden');
  }
}

function displayWord(data) {
  const word = data.word;
  const phonetic = data.phonetic || data.phonetics[0]?.text || 'N/A';
  const audioURL = data.phonetics.find(p => p.audio)?.audio;
  const meanings = data.meanings;
  const savedWords = JSON.parse(localStorage.getItem('savedWords')) || [];
  const isSaved = savedWords.includes(word);

  let html = `
    <div class="word-top">
      <h2>${word}</h2>
      <span class="${isSaved? 'saved-tag' : ''}">${isSaved? '★ Saved' : ''}</span>
    </div>
    <p class="phonetic">${phonetic}</p>
  `;

  if (audioURL) {
    html += `<audio controls src="${audioURL}"></audio>`;
  }

  meanings.forEach(m => {
    html += `
      <div class="meaning-card">
        <p class="pos">${m.partOfSpeech}</p>
        <p><b>Definition:</b> ${m.definitions[0].definition}</p>
        <p><b>Example:</b> ${m.definitions[0].example || 'No example available'}</p>
        <p class="synonyms"><b>Synonyms:</b> ${m.synonyms.join(', ') || 'None'}</p>
      </div>
    `;
  });

  html += `<button id="save-btn">${isSaved? 'Unsave Word' : 'Save Word'}</button>`;
  html += renderSavedWordsHTML();
  resultDiv.innerHTML = html;

  document.getElementById('save-btn').addEventListener('click', () => toggleSave(word));
  attachSavedWordListeners();
}

function showError(message) {
  resultDiv.innerHTML = `<p class="error">${message}</p>`;
}

function toggleSave(word) {
  let savedWords = JSON.parse(localStorage.getItem('savedWords')) || [];
  if (savedWords.includes(word)) {
    savedWords = savedWords.filter(w => w!== word);
  } else {
    savedWords.push(word);
  }
  localStorage.setItem('savedWords', JSON.stringify(savedWords));
  getWord(word);
}

function getSavedWords(){
  return JSON.parse(localStorage.getItem('savedWords')) || [];
}

function renderSavedWordsHTML(){
  const savedWords = getSavedWords();
  if (savedWords.length === 0) return '';

  return `
  <div class = "saved-section">
    <h3> Saved Words </h3>
    <div class = "saved-words-list">
      ${savedWords.map(w => `<span class="saved-word" data-word="${w}">${w}</span>`).join('')}
    </div>
  </div>
  `;
}

function renderSavedWords(){
  if(resultDiv.querySelector('p') && resultDiv.querySelectorAll('.word-top').length === 0){
    resultDiv.innerHTML = '<p>Type in any word you would like to learn more about.</p>' + renderSavedWordsHTML();
    attachSavedWordListeners();
  }
}

function attachSavedWordListeners(){
  document.querySelectorAll('.saved-word').forEach(el => {
    el.addEventListener('click', (e) => {
      const word = e.target.dataset.word;
      input.value = word;
      getWord(word);
    });
  });
}

themeBtn.addEventListener('click', () => {
  const root = document.documentElement;
  const isLight = getComputedStyle(root).getPropertyValue('--bg').trim() === '#f5f7fa';
  if (isLight) {
    root.style.setProperty('--bg', '#1e1a1a');
    root.style.setProperty('--card', '#2d274a');
    root.style.setProperty('--text', '#150404');
    root.style.setProperty('--accent', '#339147');
    themeBtn.textContent = '☀️ Theme';
  } else {
    root.style.setProperty('--bg', '#f5f7fa');
    root.style.setProperty('--card', '#ffffff');
    root.style.setProperty('--text', '#333');
    root.style.setProperty('--accent', '#5b7fff');
    themeBtn.textContent = '🌙 Theme';
  }
});