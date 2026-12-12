import {loadArt} from './art.js';
try{await loadArt();await import('./app.js');document.documentElement.dataset.ready='true';}
catch(error){document.getElementById('level-name').textContent='Не удалось загрузить мастерскую';document.getElementById('status').textContent='Обнови страницу, чтобы повторить загрузку. Твой сохранённый прогресс не изменён.';console.error(error);}
