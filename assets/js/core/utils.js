'use strict';

// Общие утилиты портала. Скрипт загружается до слоя данных и интерфейса.

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[character]));

const normalized = value => String(value ?? '').toLocaleLowerCase('ru-RU');

const nowTime = () => new Date().toLocaleTimeString('ru-RU', {
  hour: '2-digit',
  minute: '2-digit'
});

const nowStamp = () => new Date().toLocaleString('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
});

const formatDate = value => {
  if (!value) return 'Без срока';
  const date = new Date(value + 'T12:00:00');
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
};
