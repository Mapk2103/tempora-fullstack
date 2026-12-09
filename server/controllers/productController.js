const Product = require('../models/Product');
const mongoose = require('mongoose');

const isValidProductId = (id) => mongoose.isValidObjectId(id);

exports.getAllProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ isActive: true })
      .select('name description price image category stock features createdAt')
      .sort({ createdAt: -1 })
      .lean();

    res.set('Cache-Control', 'no-store');

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    next(error);
  }
};

exports.getProduct = async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  try {
    if (!isValidProductId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Identificador de producto inválido'
      });
    }

    const product = await Product.findOne({
      _id: req.params.id,
      isActive: true
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, price, image, category, stock, features } = req.body;

    if (!name || !description || !price || !image || !category) {
      return res.status(400).json({
        success: false,
        message: 'Por favor proporcione todos los campos obligatorios'
      });
    }

    const product = await Product.create({
      name,
      description,
      price,
      image,
      category,
      stock: stock || 0,
      features: features || []
    });

    res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente',
      product
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    if (!isValidProductId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Identificador de producto inválido'
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Producto actualizado exitosamente',
      product
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    if (!isValidProductId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Identificador de producto inválido'
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Producto no encontrado'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Producto eliminado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};
