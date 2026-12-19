const express = require('express');
const mongoose = require('mongoose');
const Book = require('../models/Book');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Every books endpoint requires a valid JWT
router.use(protect);

function parseInteger(value) {
  if (value === '' || value === null || value === undefined) return NaN;
  const num = Number(value);
  return Number.isInteger(num) ? num : NaN;
}

function validatePages(totalPages, pagesRead) {
  if (Number.isNaN(totalPages) || totalPages <= 0) {
    return 'Total pages must be a whole number greater than zero.';
  }
  if (Number.isNaN(pagesRead) || pagesRead < 0) {
    return 'Pages read must be a whole number and cannot be negative.';
  }
  if (pagesRead > totalPages) {
    return 'Pages read cannot be greater than total pages.';
  }
  return null;
}

// GET /api/books — retrieve only the logged-in user's books
router.get('/', async (req, res, next) => {
  try {
    const books = await Book.find({ user: req.user._id }).sort({ updatedAt: -1, createdAt: -1 });
    return res.status(200).json({ books });
  } catch (err) {
    next(err);
  }
});

// GET /api/books/:id — retrieve a single book owned by the logged-in user
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid book ID.' });
    }

    const book = await Book.findOne({ _id: req.params.id, user: req.user._id });
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    return res.status(200).json({ book });
  } catch (err) {
    next(err);
  }
});

// POST /api/books — create a new book owned by the logged-in user
router.post('/', async (req, res, next) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const author = typeof req.body.author === 'string' ? req.body.author.trim() : '';
    const totalPages = parseInteger(req.body.totalPages);
    const pagesRead =
      req.body.pagesRead === '' || req.body.pagesRead === undefined ? 0 : parseInteger(req.body.pagesRead);

    if (!title) {
      return res.status(400).json({ message: 'Book title is required.' });
    }
    if (!author) {
      return res.status(400).json({ message: 'Author name is required.' });
    }

    const pageError = validatePages(totalPages, pagesRead);
    if (pageError) {
      return res.status(400).json({ message: pageError });
    }

    const book = await Book.create({
      user: req.user._id,
      title,
      author,
      totalPages,
      pagesRead,
    });

    return res.status(201).json({
      message: `"${book.title}" added to your library.`,
      book,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/books/:id — update a book owned by the logged-in user
router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid book ID.' });
    }

    const book = await Book.findOne({ _id: req.params.id, user: req.user._id });
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    const nextTitle =
      req.body.title !== undefined
        ? typeof req.body.title === 'string'
          ? req.body.title.trim()
          : ''
        : book.title;
    const nextAuthor =
      req.body.author !== undefined
        ? typeof req.body.author === 'string'
          ? req.body.author.trim()
          : ''
        : book.author;
    const nextTotalPages =
      req.body.totalPages !== undefined ? parseInteger(req.body.totalPages) : book.totalPages;
    const nextPagesRead =
      req.body.pagesRead !== undefined ? parseInteger(req.body.pagesRead) : book.pagesRead;

    if (!nextTitle) {
      return res.status(400).json({ message: 'Book title is required.' });
    }
    if (!nextAuthor) {
      return res.status(400).json({ message: 'Author name is required.' });
    }

    const pageError = validatePages(nextTotalPages, nextPagesRead);
    if (pageError) {
      return res.status(400).json({ message: pageError });
    }

    book.title = nextTitle;
    book.author = nextAuthor;
    book.totalPages = nextTotalPages;
    book.pagesRead = nextPagesRead;

    await book.save();

    return res.status(200).json({
      message: `Progress updated for "${book.title}".`,
      book,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/books/:id — delete a book owned by the logged-in user
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid book ID.' });
    }

    const book = await Book.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!book) {
      return res.status(404).json({ message: 'Book not found.' });
    }

    return res.status(200).json({
      message: `"${book.title}" removed from your library.`,
      deletedId: book._id,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
