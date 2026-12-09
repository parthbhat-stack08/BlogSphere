
import Category from '../models/Category.js';
import Blog from '../models/Blog.js';

const categorySlug = (value) => value.toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

const sendCategoryError = (error, next, res) => {
  if (error?.code === 11000) {
    return res.status(400).json({ success: false, message: 'A category with this name or slug already exists' });
  }
  if (error?.name === 'ValidationError' || error?.name === 'CastError') {
    return res.status(400).json({ success: false, message: error.message });
  }
  return next(error);
};

// @desc    Get all categories
// @route   GET /api/v1/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find()
      .sort({ name: 1 })
      .lean();

    res.status(200).json({
      success: true,
      message: 'Categories fetched successfully',
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single category by slug
// @route   GET /api/v1/categories/:slug
// @access  Public
const getCategoryBySlug = async (req, res, next) => {
  try {
    const category = await Category.findOne({
      slug: req.params.slug,
    }).lean();

    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }

    res.status(200).json({
      success: true,
      message: 'Category fetched successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description = '', slug, isActive } = req.body || {};
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }
    if (typeof description !== 'string' || description.length > 200) {
      return res.status(400).json({ success: false, message: 'Description must be 200 characters or fewer' });
    }
    if (slug !== undefined && typeof slug !== 'string') {
      return res.status(400).json({ success: false, message: 'Slug must be a string' });
    }
    if (isActive !== undefined && typeof isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isActive must be a boolean' });
    }
    const normalizedSlug = categorySlug(slug?.trim() || name);
    if (!normalizedSlug) return res.status(400).json({ success: false, message: 'Category name must produce a valid slug' });

    const category = await Category.create({
      name: name.trim(),
      slug: normalizedSlug,
      description: description.trim(),
      ...(isActive === undefined ? {} : { isActive }),
    });
    return res.status(201).json({ success: true, message: 'Category created successfully', data: category });
  } catch (error) { return sendCategoryError(error, next, res); }
};

const updateCategory = async (req, res, next) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid category ID' });
    }
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: 'A category update object is required' });
    }
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    const body = req.body;
    const editableFields = ['name', 'slug', 'description', 'isActive'];
    if (!editableFields.some((field) => Object.hasOwn(body, field))) {
      return res.status(400).json({ success: false, message: 'At least one editable category field is required' });
    }
    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || !body.name.trim()) {
        return res.status(400).json({ success: false, message: 'Category name cannot be empty' });
      }
      category.name = body.name.trim();
    }
    if (body.slug !== undefined) {
      if (typeof body.slug !== 'string' || !body.slug.trim()) {
        return res.status(400).json({ success: false, message: 'Slug cannot be empty' });
      }
      category.slug = categorySlug(body.slug);
    } else if (body.name !== undefined) {
      category.slug = categorySlug(body.name);
    }
    if (body.description !== undefined) {
      if (typeof body.description !== 'string' || body.description.length > 200) {
        return res.status(400).json({ success: false, message: 'Description must be 200 characters or fewer' });
      }
      category.description = body.description.trim();
    }
    if (body.isActive !== undefined) {
      if (typeof body.isActive !== 'boolean') {
        return res.status(400).json({ success: false, message: 'isActive must be a boolean' });
      }
      category.isActive = body.isActive;
    }
    if (!category.slug) return res.status(400).json({ success: false, message: 'Category name must produce a valid slug' });
    await category.save();
    return res.status(200).json({ success: true, message: 'Category updated successfully', data: category });
  } catch (error) { return sendCategoryError(error, next, res); }
};

const deleteCategory = async (req, res, next) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid category ID' });
    }
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    if (await Blog.exists({ category: category._id })) {
      return res.status(400).json({ success: false, message: 'Category cannot be deleted while blogs use it' });
    }
    await category.deleteOne();
    return res.status(200).json({ success: true, message: 'Category deleted successfully', data: { _id: category._id } });
  } catch (error) { return next(error); }
};

export { getCategories, getCategoryBySlug, createCategory, updateCategory, deleteCategory };
