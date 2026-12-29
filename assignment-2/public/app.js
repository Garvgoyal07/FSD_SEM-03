'use strict';

const bookGrid = document.querySelector('#book-grid');
const searchInput = document.querySelector('#search-input');
const categoryFilter = document.querySelector('#category-filter');
const statusFilter = document.querySelector('#status-filter');
const resultsLabel = document.querySelector('#results-label');
const totalCount = document.querySelector('#total-count');
const availableCount = document.querySelector('#available-count');
const checkedOutCount = document.querySelector('#checked-out-count');
const connectionStatus = document.querySelector('.header-status');
const connectionText = document.querySelector('#connection-status');
const dialog = document.querySelector('#book-dialog');
const form = document.querySelector('#book-form');
const dialogTitle = document.querySelector('#dialog-title');
const saveButton = document.querySelector('#save-book');
const toast = document.querySelector('#toast');

let books = [];
let editingBookId = null;
let toastTimeout;

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw new Error(payload.error || `Request failed (${response.status}).`);
  }

  return payload;
}

function showToast(message, isError = false) {
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.toggle('is-error', isError);
  toast.classList.add('is-visible');
  toastTimeout = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3200);
}

function setConnectionState(state, message) {
  connectionStatus.classList.toggle('is-online', state === 'online');
  connectionStatus.classList.toggle('is-error', state === 'error');
  connectionText.textContent = message;
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function makeBookCard(book) {
  const card = document.createElement('article');
  card.className = 'book-card';

  const top = document.createElement('div');
  top.className = 'book-card-top';
  top.append(createTextElement('span', 'category-pill', book.category));
  const availability = createTextElement(
    'span',
    `availability-pill${book.available ? '' : ' is-checked-out'}`,
    book.status,
  );
  top.append(availability);
  card.append(top);

  card.append(createTextElement('h3', '', book.title));
  card.append(createTextElement('p', 'book-author', `by ${book.author}`));

  const isbn = document.createElement('p');
  isbn.className = 'book-isbn';
  isbn.append(createTextElement('strong', '', 'ISBN'));
  isbn.append(document.createTextNode(book.isbn));
  card.append(isbn);

  const actions = document.createElement('div');
  actions.className = 'book-card-actions';
  const editButton = createTextElement('button', 'book-action', 'Edit');
  editButton.type = 'button';
  editButton.dataset.action = 'edit';
  editButton.dataset.id = book.id;
  editButton.setAttribute('aria-label', `Edit ${book.title}`);

  const deleteButton = createTextElement('button', 'book-action is-delete', 'Delete');
  deleteButton.type = 'button';
  deleteButton.dataset.action = 'delete';
  deleteButton.dataset.id = book.id;
  deleteButton.setAttribute('aria-label', `Delete ${book.title}`);

  actions.append(editButton, deleteButton);
  card.append(actions);
  return card;
}

function updateCategoryOptions() {
  const selectedCategory = categoryFilter.value;
  const categories = [...new Set(books.map((book) => book.category))]
    .sort((left, right) => left.localeCompare(right));

  categoryFilter.replaceChildren(new Option('All categories', ''));
  for (const category of categories) {
    categoryFilter.add(new Option(category, category));
  }
  categoryFilter.value = categories.includes(selectedCategory) ? selectedCategory : '';
}

function getVisibleBooks() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value.toLowerCase();
  const selectedStatus = statusFilter.value;

  return books.filter((book) => {
    const searchableText = `${book.title} ${book.author} ${book.isbn}`.toLowerCase();
    const matchesSearch = !query || searchableText.includes(query);
    const matchesCategory = !selectedCategory
      || book.category.toLowerCase() === selectedCategory;
    const matchesStatus = !selectedStatus
      || (selectedStatus === 'available' ? book.available : !book.available);

    return matchesSearch && matchesCategory && matchesStatus;
  });
}

function renderBooks() {
  const visibleBooks = getVisibleBooks();
  bookGrid.replaceChildren();
  totalCount.textContent = String(books.length);
  availableCount.textContent = String(books.filter((book) => book.available).length);
  checkedOutCount.textContent = String(books.filter((book) => !book.available).length);
  resultsLabel.textContent = `${visibleBooks.length} ${visibleBooks.length === 1 ? 'book' : 'books'} shown`;

  if (visibleBooks.length === 0) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.append(
      createTextElement('strong', '', books.length ? 'No books found' : 'Your shelves are waiting'),
      createTextElement(
        'span',
        '',
        books.length
          ? 'Try another search or adjust your filters.'
          : 'Add a book to start building your library.',
      ),
    );
    bookGrid.append(emptyState);
    return;
  }

  for (const book of visibleBooks) {
    bookGrid.append(makeBookCard(book));
  }
}

async function loadBooks() {
  try {
    await apiRequest('/api/health');
    setConnectionState('online', 'Library is online');
    books = await apiRequest('/api/books');
    updateCategoryOptions();
    renderBooks();
  } catch (error) {
    setConnectionState('error', 'Library connection issue');
    resultsLabel.textContent = 'Could not load the collection.';
    bookGrid.replaceChildren(
      createTextElement('div', 'empty-state', error.message),
    );
    showToast(error.message, true);
  }
}

function openAddDialog() {
  editingBookId = null;
  form.reset();
  form.elements.available.value = 'true';
  dialogTitle.textContent = 'Add a book';
  saveButton.textContent = 'Save book';
  dialog.showModal();
  form.elements.title.focus();
}

function openEditDialog(book) {
  editingBookId = book.id;
  form.elements.title.value = book.title;
  form.elements.author.value = book.author;
  form.elements.category.value = book.category;
  form.elements.isbn.value = book.isbn;
  form.elements.available.value = String(book.available);
  dialogTitle.textContent = 'Edit book';
  saveButton.textContent = 'Save changes';
  dialog.showModal();
  form.elements.title.focus();
}

function readFormValues() {
  return {
    title: form.elements.title.value.trim(),
    author: form.elements.author.value.trim(),
    category: form.elements.category.value.trim(),
    isbn: form.elements.isbn.value.trim(),
    available: form.elements.available.value === 'true',
  };
}

async function saveBook(event) {
  event.preventDefault();
  if (!form.reportValidity()) {
    return;
  }

  const isEditing = editingBookId !== null;
  const url = isEditing ? `/api/books/${editingBookId}` : '/api/books';
  const method = isEditing ? 'PUT' : 'POST';

  try {
    await apiRequest(url, {
      method,
      body: JSON.stringify(readFormValues()),
    });
    dialog.close();
    showToast(isEditing ? 'Book updated.' : 'Book added to the collection.');
    await loadBooks();
  } catch (error) {
    showToast(error.message, true);
  }
}

async function deleteBook(book) {
  if (!window.confirm(`Delete "${book.title}" from the collection?`)) {
    return;
  }

  try {
    await apiRequest(`/api/books/${book.id}`, { method: 'DELETE' });
    showToast('Book removed from the collection.');
    await loadBooks();
  } catch (error) {
    showToast(error.message, true);
  }
}

bookGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) {
    return;
  }

  const book = books.find((item) => item.id === Number(button.dataset.id));
  if (!book) {
    showToast('That book is no longer in the collection.', true);
    return;
  }

  if (button.dataset.action === 'edit') {
    openEditDialog(book);
  } else if (button.dataset.action === 'delete') {
    deleteBook(book);
  }
});

document.querySelector('#open-add-book').addEventListener('click', openAddDialog);
document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#cancel-dialog').addEventListener('click', () => dialog.close());
document.querySelector('#view-all').addEventListener('click', () => {
  searchInput.value = '';
  categoryFilter.value = '';
  statusFilter.value = '';
  renderBooks();
});
form.addEventListener('submit', saveBook);
searchInput.addEventListener('input', renderBooks);
categoryFilter.addEventListener('change', renderBooks);
statusFilter.addEventListener('change', renderBooks);

loadBooks();
