import { Request, Response } from 'express';

import db from '../db/database';
import { Product } from '../types/Product';

export const getAllProducts = (_: Request, res: Response) => {
  const database = db.getDb();

  database.all(
    `SELECT products.*,
      COUNT(price) OVER (ORDER BY price RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cheaperCount,
      AVG(price) OVER () AS avgPrice
    FROM products
    ORDER BY id`,
    [],
    (error: Error | null, products: Array<Product>) => {
      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.json({
        data: products,
        message: 'success'
      });
    }
  );
};

export const createProduct = (req, res) => {
  const { name, price, stock } = req.body;
  const database = db.getDb();

  database.run(`INSERT INTO products (name, price, stock) VALUES (?, ?, ?)`, [name, price, stock], function (err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Error creating product' });
    }
    res.status(201).json({
      id: this.lastID,
      name,
      price,
      stock
    });
  });
};

export const getProduct = (req, res) => {
  const id = req.params.id;
  const database = db.getDb();

  database.get('SELECT * FROM products WHERE id = ?', [id], (error, result) => {
    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }
    res.json({
      data: result,
      message: 'success'
    });
  });
};

export const updateStock = (req, res) => {
  const { id } = req.params;
  const { stock } = req.body;
  const database = db.getDb();

  database.run(`UPDATE products SET stock = ? WHERE id = ?`, [stock, id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to update stock' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ success: true });
  });
};
