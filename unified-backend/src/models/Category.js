// src/models/Category.js
export class Category {
  constructor({ categoryId, categoryName, description }) {
    this.categoryId = Number(categoryId);
    this.categoryName = categoryName;
    this.description = description;
  }
}
