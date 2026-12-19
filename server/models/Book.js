const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner user is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      maxlength: [160, 'Book title cannot exceed 160 characters'],
    },
    author: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true,
      maxlength: [120, 'Author name cannot exceed 120 characters'],
    },
    totalPages: {
      type: Number,
      required: [true, 'Total pages is required'],
      min: [1, 'Total pages must be greater than zero'],
      validate: {
        validator: Number.isInteger,
        message: 'Total pages must be a whole number',
      },
    },
    pagesRead: {
      type: Number,
      required: [true, 'Pages read is required'],
      default: 0,
      min: [0, 'Pages read cannot be negative'],
      validate: [
        {
          validator: Number.isInteger,
          message: 'Pages read must be a whole number',
        },
        {
          validator: function checkNotExceedingTotal(value) {
            // Works on save; updates also validate explicitly in routes
            if (typeof this.totalPages === 'number') {
              return value <= this.totalPages;
            }
            return true;
          },
          message: 'Pages read cannot exceed total pages',
        },
      ],
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

bookSchema.virtual('progress').get(function getProgress() {
  if (!this.totalPages || this.totalPages <= 0) return 0;
  return Math.min(100, Math.round((this.pagesRead / this.totalPages) * 100));
});

bookSchema.virtual('status').get(function getStatus() {
  if (this.pagesRead === 0) return 'Not Started';
  if (this.pagesRead >= this.totalPages) return 'Completed';
  return 'Reading';
});

bookSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Book', bookSchema);
